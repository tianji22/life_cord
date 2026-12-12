using System;
using System.IO;
using System.Text;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO.Compression;
using System.Linq;

static class Package
{
    static void Main(string[] args)
    {
        if (args[0] == "icon") { IconFile(args[1]); return; }
        if (args[0] != "archive") throw new ArgumentException();
        using (var stream = File.Create(args[1]))
        using (var zip = new ZipArchive(stream, ZipArchiveMode.Create, false, Encoding.UTF8))
        {
            foreach (string name in args.Skip(3))
            {
                var entry = zip.CreateEntry(Path.GetFileName(args[2]) + "/" + name, CompressionLevel.Optimal);
                using (var input = File.OpenRead(Path.Combine(args[2], name)))
                using (var output = entry.Open()) input.CopyTo(output);
            }
        }
    }

    // Draw the vector sunrise at each Windows shell size, with a light keyline for dark taskbars.
    static byte[] Sunrise(int size)
    {
        using (var bmp = new Bitmap(size, size, PixelFormat.Format32bppArgb))
        using (var g = Graphics.FromImage(bmp))
        using (var stream = new MemoryStream())
        using (var rays = new Pen(Color.FromArgb(234,109,49), 4.3f))
        using (var face = new Pen(Color.FromArgb(83,54,32), size <= 24 ? 3.5f : 2.5f))
        using (var cream = new SolidBrush(Color.FromArgb(255,250,224)))
        using (var orange = new SolidBrush(Color.FromArgb(255,150,67)))
        using (var pine = new SolidBrush(Color.FromArgb(31,107,82)))
        using (var leaf = new SolidBrush(Color.FromArgb(108,152,84)))
        using (var hills = new GraphicsPath())
        {
            g.SmoothingMode = SmoothingMode.AntiAlias;
            g.ScaleTransform(size/64f, size/64f);
            g.FillEllipse(cream, 0, 0, 64, 64);
            g.TranslateTransform(2, 2);
            rays.StartCap = rays.EndCap = face.StartCap = face.EndCap = LineCap.Round;
            for (int i=0; i<=6; i++)
            {
                double a = Math.PI*i/6;
                float x=(float)Math.Cos(a), y=-(float)Math.Sin(a);
                g.DrawLine(rays,30+x*22,31+y*22,30+x*26,31+y*26);
            }
            g.FillEllipse(orange,13,14,34,34);
            g.DrawLine(face,24,26,24,29);
            g.DrawLine(face,36,26,36,29);
            g.DrawBezier(face,26,33,28,36,32,36,34,33);
            hills.AddBezier(3,38,18,36,32,39,48,52);
            hills.AddBezier(48,52,28,59,11,54,3,38);
            g.FillPath(pine,hills);
            hills.Reset();
            hills.AddBezier(32,40,40,36,49,35,58,36);
            hills.AddBezier(58,36,57,41,54,46,50,49);
            hills.CloseFigure();
            g.FillPath(leaf,hills);
            bmp.Save(stream,ImageFormat.Png);
            return stream.ToArray();
        }
    }

    static void IconFile(string path)
    {
        int[] sizes = {16,20,24,32,40,48,64,96,128,256};
        var frames = sizes.Select(Sunrise).ToArray();
        int offset=6+16*sizes.Length;
        using (var output=new BinaryWriter(File.Create(path)))
        {
            output.Write((short)0);
            output.Write((short)1);
            output.Write((short)sizes.Length);
            for (int i=0;i<sizes.Length;i++)
            {
                output.Write((byte)(sizes[i]%256));
                output.Write((byte)(sizes[i]%256));
                output.Write((short)0);
                output.Write((short)1);
                output.Write((short)32);
                output.Write(frames[i].Length);
                output.Write(offset);
                offset+=frames[i].Length;
            }
            foreach (var frame in frames) output.Write(frame);
        }
    }
}
