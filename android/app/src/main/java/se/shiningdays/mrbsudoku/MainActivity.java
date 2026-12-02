package se.shiningdays.mrbsudoku;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(AppEnvironmentPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
