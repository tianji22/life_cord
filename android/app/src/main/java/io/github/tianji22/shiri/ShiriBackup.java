package io.github.tianji22.shiri;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.IOException;
import java.io.OutputStream;
import java.io.OutputStreamWriter;
import java.io.Writer;
import java.nio.charset.StandardCharsets;

@CapacitorPlugin(name = "ShiriBackup")
public class ShiriBackup extends Plugin {
    private Writer output;

    @PluginMethod
    public void create(PluginCall call) {
        closePending();
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT)
            .addCategory(Intent.CATEGORY_OPENABLE)
            .setType("application/json")
            .putExtra(Intent.EXTRA_TITLE, call.getString("name"));
        try {
            startActivityForResult(call, intent, "onSelected");
        } catch (ActivityNotFoundException error) {
            call.reject("无法打开系统文件选择器", error);
        }
    }

    @ActivityCallback
    private void onSelected(PluginCall call, ActivityResult result) {
        if (call == null) return;
        Intent data = result.getData();
        Uri uri = data == null ? null : data.getData();
        JSObject response = new JSObject();
        if (result.getResultCode() != Activity.RESULT_OK || uri == null) {
            response.put("selected", false);
            call.resolve(response);
            return;
        }
        bridge.execute(() -> {
            try {
                OutputStream stream = getContext().getContentResolver().openOutputStream(uri, "wt");
                if (stream == null) throw new IOException("No output stream");
                output = new OutputStreamWriter(stream, StandardCharsets.UTF_8);
                response.put("selected", true);
                call.resolve(response);
            } catch (IOException | SecurityException error) {
                call.reject("无法创建备份，请换一个保存位置", error);
            }
        });
    }

    @PluginMethod
    public void write(PluginCall call) {
        String text = call.getString("text");
        if (output == null || text == null) {
            call.reject("请重新导出备份");
            return;
        }
        try {
            output.write(text);
            if (call.getBoolean("last", false)) {
                output.close();
                output = null;
            }
            call.resolve();
        } catch (IOException error) {
            closePending();
            call.reject("备份未写完，请检查剩余空间后重新导出", error);
        }
    }

    private void closePending() {
        if (output == null) return;
        try {
            output.close();
        } catch (IOException ignored) {
            // The previous export was already interrupted.
        }
        output = null;
    }

    @Override
    protected void handleOnDestroy() {
        closePending();
    }
}
