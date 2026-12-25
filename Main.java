package ir.arzyndev.teamyar;
import android.app.*;import android.os.*;import android.view.*;import android.webkit.*;import android.content.*;import android.net.Uri;
public class Main extends Activity{
WebView w;
public void onCreate(Bundle b){super.onCreate(b);
w=new WebView(this);w.setBackgroundColor(0xff101322);android.widget.FrameLayout root=new android.widget.FrameLayout(this);root.addView(w,-1,-1);setContentView(root);
if(Build.VERSION.SDK_INT>=30){getWindow().setDecorFitsSystemWindows(false);root.setOnApplyWindowInsetsListener((v,i)->{android.graphics.Insets a=i.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());v.setPadding(a.left,a.top,a.right,a.bottom);return WindowInsets.CONSUMED;});}
WebSettings s=w.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);
w.setWebViewClient(new WebViewClient(){
public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){Uri u=r.getUrl();if(r.isForMainFrame()&&r.hasGesture()&&Tools.allowed(u)){startActivity(new Intent(Main.this,Tools.class).setData(u));return true;}if("https".equals(u.getScheme())&&r.hasGesture())try{startActivity(new Intent(Intent.ACTION_VIEW,u));}catch(Exception e){}return true;}
});
try{java.io.InputStream in=getAssets().open("index.html");java.util.Scanner sc=new java.util.Scanner(in,"UTF-8").useDelimiter("\\A");w.loadDataWithBaseURL("https://teamyar.invalid/",sc.next(),"text/html","UTF-8",null);sc.close();}catch(Exception e){throw new RuntimeException(e);}
}
public void onBackPressed(){w.evaluateJavascript("back()",r->{if(!"true".equals(r))finish();});}
}
