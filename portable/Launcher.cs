using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Windows.Forms;

[assembly: AssemblyTitle("拾日")]
[assembly: AssemblyProduct("拾日")]
[assembly: AssemblyCopyright("Copyright (c) 2026 tianji22")]
[assembly: AssemblyDescription("拾日 · 本地生活图鉴")]
[assembly: AssemblyVersion("1.0.0.0")]
[assembly: AssemblyFileVersion("1.0.0.0")]

namespace Shiri
{
    internal static class Launcher
    {
        const int Port = 8765;
        const string Address = "http://127.0.0.1:8765/";

        [STAThread]
        static void Main()
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            string home = AppDomain.CurrentDomain.BaseDirectory;
            try
            {
                using (var site = new LocalSite(home, Port))
                {
                    try { site.Start(); }
                    catch (SocketException)
                    {
                        if (AlreadyOpen()) Open(Address);
                        else Warn("无法使用本机端口 8765。请关闭占用该端口的程序后重新打开拾日。");
                        return;
                    }

                    using (var menu = new ContextMenuStrip())
                    using (var icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath))
                    using (var tray = new NotifyIcon())
                    {
                        menu.Items.Add("打开拾日", null, delegate { Open(Address); });
                        menu.Items.Add(new ToolStripSeparator());
                        foreach (string folder in new[] {"卡片背景", "系统背景"})
                        {
                            string path = Path.Combine(home, folder);
                            menu.Items.Add("打开" + folder + "文件夹", null, delegate { Open(path); });
                        }
                        menu.Items.Add(new ToolStripSeparator());
                        menu.Items.Add("退出拾日", null, delegate { Application.ExitThread(); });
                        tray.Text = "拾日 1.0  ·  双击打开，右键退出";
                        tray.Icon = icon;
                        tray.ContextMenuStrip = menu;
                        tray.DoubleClick += delegate { Open(Address); };
                        tray.Visible = true;
                        Open(Address);
                        Application.Run();
                        tray.Visible = false;
                    }
                }
            }
            catch (Exception ex) { Warn("启动失败，请先完整解压文件夹后重试。\n\n" + ex.Message); }
        }

        static bool AlreadyOpen()
        {
            try
            {
                var request = (HttpWebRequest)WebRequest.Create(Address);
                request.Proxy = null;
                request.Method = "HEAD";
                request.Timeout = 2000;
                request.ReadWriteTimeout = 2000;
                request.AllowAutoRedirect = false;
                using (var response = (HttpWebResponse)request.GetResponse())
                    return response.StatusCode == HttpStatusCode.OK && response.Headers["X-Shiri-App"] == "journal";
            }
            catch (WebException) { return false; }
        }

        static void Open(string target)
        {
            try
            {
                if (target != Address && !Directory.Exists(target))
                {
                    Warn("请先完整解压，缺少文件夹\n" + target);
                    return;
                }
                Process.Start(new ProcessStartInfo(target) { UseShellExecute = true });
            }
            catch (Exception) { Warn("无法自动打开，请手动访问\n" + target); }
        }

        static void Warn(string message)
        {
            MessageBox.Show(message, "拾日", MessageBoxButtons.OK, MessageBoxIcon.Information);
        }
    }
}
