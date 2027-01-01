package com.amazoniablendburger.app;

import android.content.Context;
import android.print.PrintAttributes;
import android.print.PrintManager;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "ReportPrinter")
public class ReportPrinterPlugin extends Plugin {
    @PluginMethod
    public void print(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            try {
                PrintManager manager = (PrintManager) getActivity().getSystemService(Context.PRINT_SERVICE);
                manager.print("Amazônia Blend Burger - Pedido",
                    getBridge().getWebView().createPrintDocumentAdapter("Pedido"),
                    new PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.ISO_A5).build());
                call.resolve();
            } catch (Exception error) {
                call.reject("Não foi possível imprimir o relatório", error);
            }
        });
    }
}
