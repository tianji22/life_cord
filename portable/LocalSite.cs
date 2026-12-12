using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Text;
using System.Threading;
using System.Web.Script.Serialization;

namespace Shiri
{
    // Only static app resources and the two sibling picture folders are accessible.
    public sealed class LocalSite : IDisposable
    {
        readonly TcpListener listener;
        readonly string home;
        volatile bool closing;
        static readonly Assembly App = typeof(LocalSite).Assembly;
        static readonly HashSet<string> Resources = new HashSet<string>(App.GetManifestResourceNames());
        const string Policy = "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";
        public int Port { get { return ((IPEndPoint)listener.LocalEndpoint).Port; } }

        public LocalSite(string directory, int port)
        {
            home = directory;
            listener = new TcpListener(IPAddress.Loopback, port);
            listener.ExclusiveAddressUse = true;
        }

        public void Start()
        {
            listener.Start();
            new Thread(Accept) { IsBackground = true }.Start();
        }

        public void Dispose()
        {
            closing = true;
            listener.Stop();
        }

        void Accept()
        {
            while (!closing)
            {
                try
                {
                    var client = listener.AcceptTcpClient();
                    ThreadPool.QueueUserWorkItem(Handle, client);
                }
                catch (SocketException) { if (!closing) Thread.Sleep(100); }
                catch (ObjectDisposedException) { return; }
                catch (InvalidOperationException) { return; }
            }
        }

        void Handle(object arg)
        {
            using (var client = (TcpClient)arg)
            {
                try
                {
                    client.ReceiveTimeout = 5000;
                    client.SendTimeout = 15000;
                    using (var stream = client.GetStream()) Serve(stream);
                }
                catch (IOException) { }
                catch (SocketException) { }
                catch (ObjectDisposedException) { }
            }
        }

        static string[] Headers(NetworkStream stream)
        {
            byte[] buffer = new byte[16384];
            int count = 0;
            while (count < buffer.Length)
            {
                int read = stream.Read(buffer, count, buffer.Length - count);
                if (read == 0) break;
                int start = Math.Max(0, count - 3);
                count += read;
                for (int i = start; i <= count - 4; i++)
                    if (buffer[i] == 13 && buffer[i+1] == 10 && buffer[i+2] == 13 && buffer[i+3] == 10)
                        return Encoding.ASCII.GetString(buffer, 0, i).Split(new[] { "\r\n" }, StringSplitOptions.None);
            }
            return null;
        }

        void Serve(NetworkStream stream)
        {
            string[] lines = Headers(stream);
            if (lines == null) return;
            string[] first = lines[0].Split(' ');
            if (first.Length != 3 || !first[1].StartsWith("/")) { Error(stream, "400 Bad Request"); return; }
            if (first[0] != "GET" && first[0] != "HEAD") { Error(stream, "405 Method Not Allowed"); return; }
            var fields = new Dictionary<string,string>(StringComparer.OrdinalIgnoreCase);
            foreach (string line in lines.Skip(1))
            {
                int colon = line.IndexOf(':');
                if (colon > 0) fields[line.Substring(0, colon).Trim()] = line.Substring(colon + 1).Trim();
            }
            string host, source;
            if (!fields.TryGetValue("Host", out host) || (host != "127.0.0.1:" + Port && host != "localhost:" + Port))
            { Error(stream, "403 Forbidden"); return; }

            string route = first[1].Substring(1).Split('?')[0];
            if (route == "") route = "index.html";
            bool library = route.StartsWith("library/", StringComparison.Ordinal);
            if (library && fields.TryGetValue("Sec-Fetch-Site", out source) && source == "cross-site")
            { Error(stream, "403 Forbidden"); return; }
            string mime = null;
            Stream body = null;
            try
            {
                if (library) body = Library(route, out mime);
                else if (Resources.Contains("web/" + route))
                {
                    mime = Mime(route);
                    body = App.GetManifestResourceStream("web/" + route);
                }
            }
            catch (IOException) { }
            catch (UnauthorizedAccessException) { }
            catch (ArgumentException) { }
            catch (UriFormatException) { }
            catch (NotSupportedException) { }
            catch (InvalidOperationException) { }
            using (body)
            {
                if (body == null) { Error(stream, "404 Not Found"); return; }
                Send(stream, "HTTP/1.1 200 OK\r\nConnection: close\r\nContent-Type: " + mime +
                    "\r\nContent-Length: " + body.Length + "\r\nCache-Control: " + (library ? "no-store" : "no-cache") +
                    "\r\nX-Shiri-App: journal\r\nX-Content-Type-Options: nosniff\r\nCross-Origin-Resource-Policy: same-origin" +
                    "\r\nContent-Security-Policy: " + Policy + "\r\n\r\n");
                if (first[0] == "GET") body.CopyTo(stream);
            }
        }

        Stream Library(string route, out string mime)
        {
            mime = null;
            string[] parts = route.Split('/');
            if (parts.Length > 3) return null;
            string folder = parts[1] == "covers" ? "卡片背景" : parts[1] == "backgrounds" ? "系统背景" : null;
            if (folder == null) return null;
            var directory = new DirectoryInfo(Path.Combine(home, folder));
            if (!directory.Exists || (directory.Attributes & FileAttributes.ReparsePoint) != 0) return null;
            if (parts.Length == 2 || parts[2] == "")
            {
                string[] names = directory.EnumerateFiles().Where(f => Picture(f.Name) &&
                    (f.Attributes & FileAttributes.ReparsePoint) == 0).Select(f => f.Name)
                    .OrderBy(n => n, StringComparer.CurrentCultureIgnoreCase).ToArray();
                mime = "application/json; charset=utf-8";
                return new MemoryStream(Encoding.UTF8.GetBytes(new JavaScriptSerializer().Serialize(names)));
            }
            string name = Uri.UnescapeDataString(parts[2]);
            if (!Picture(name)) return null;
            var image = new FileInfo(Path.Combine(directory.FullName, name));
            if (!image.Exists || (image.Attributes & FileAttributes.ReparsePoint) != 0) return null;
            mime = Mime(name);
            return image.OpenRead();
        }

        static bool Picture(string name)
        {
            if (name.Length == 0 || name.Length > 255 || name[0] == '.' ||
                name.IndexOfAny(Path.GetInvalidFileNameChars()) >= 0) return false;
            string mime = Mime(name);
            return mime != null && mime.StartsWith("image/") && mime != "image/svg+xml";
        }

        static string Mime(string file)
        {
            switch (Path.GetExtension(file).ToLowerInvariant())
            {
                case ".html": return "text/html; charset=utf-8";
                case ".js": return "text/javascript; charset=utf-8";
                case ".css": return "text/css; charset=utf-8";
                case ".svg": return "image/svg+xml";
                case ".jpg": case ".jpeg": return "image/jpeg";
                case ".png": return "image/png";
                case ".webp": return "image/webp";
                case ".gif": return "image/gif";
                default: return null;
            }
        }

        static void Error(NetworkStream stream, string status)
        {
            Send(stream, "HTTP/1.1 " + status + "\r\nContent-Length: 0\r\nConnection: close\r\n\r\n");
        }

        static void Send(NetworkStream stream, string text)
        {
            byte[] bytes = Encoding.ASCII.GetBytes(text);
            stream.Write(bytes, 0, bytes.Length);
        }
    }
}
