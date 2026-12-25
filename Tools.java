package ir.arzyndev.teamyar;
import android.app.*;
import android.content.*;
import android.net.Uri;
import android.os.*;
import android.view.*;
import android.widget.*;
import android.webkit.*;
public class Tools extends Activity {
 WebView w; String home; TextView title,notice;ProgressBar progress;
 static boolean allowed(Uri u){
 if(u==null||!"https".equals(u.getScheme())||u.getUserInfo()!=null||u.getPort()!=-1)return false;
 String h=u.getEncodedAuthority();
 return "powerleagueprodigy.com".equals(h)||"www.powerleagueprodigy.com".equals(h)||"brawltime.ninja".equals(h)||"www.brawltime.ninja".equals(h)||"brawlify.com".equals(h)||"www.brawlify.com".equals(h);
 }
 int dp(int d){return Math.round(d*getResources().getDisplayMetrics().density);}
 void action(LinearLayout bar,String t,View.OnClickListener act){
 Button b=new Button(this);b.setText(t);b.setTextSize(13);b.setTextColor(0xffd5ff81);b.setBackgroundColor(0xff1d2136);b.setPadding(0,0,0,0);b.setOnClickListener(act);bar.addView(b,new LinearLayout.LayoutParams(0,dp(48),1));}
 void external(String s){try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(s)));}catch(Exception e){Toast.makeText(this,"مرورگر پیدا نشد",Toast.LENGTH_SHORT).show();}}
 public void onCreate(Bundle b){
 super.onCreate(b);Uri u=getIntent().getData();if(!allowed(u)){finish();return;}home=u.toString();
 LinearLayout root=new LinearLayout(this);root.setOrientation(LinearLayout.VERTICAL);root.setBackgroundColor(0xff141728);root.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);setContentView(root);
 if(Build.VERSION.SDK_INT>=35)root.setOnApplyWindowInsetsListener((v,i)->{android.graphics.Insets a=i.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());v.setPadding(a.left,a.top,a.right,a.bottom);return WindowInsets.CONSUMED;});
 title=new TextView(this);title.setGravity(Gravity.CENTER);title.setTextColor(0xffdde0f9);title.setText(u.getHost());root.addView(title,-1,dp(28));
 LinearLayout bar=new LinearLayout(this);root.addView(bar,-1,dp(48));
 w=new WebView(this);w.setLayoutDirection(View.LAYOUT_DIRECTION_LTR);
 action(bar,"بستن",v->finish());action(bar,"برگشت",v->onBackPressed());action(bar,"تازه‌سازی",v->w.reload());action(bar,"مرورگر ↗",v->{String s=w.getUrl();external(s!=null&&allowed(Uri.parse(s))?s:home);});
 progress=new ProgressBar(this,null,android.R.attr.progressBarStyleHorizontal);root.addView(progress,-1,dp(4));
 notice=new TextView(this);notice.setGravity(Gravity.CENTER);notice.setTextColor(0xffffd7bb);notice.setPadding(8,12,8,12);notice.setVisibility(View.GONE);root.addView(notice,-1,-2);root.addView(w,new LinearLayout.LayoutParams(-1,0,1));
 WebSettings s=w.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);s.setUseWideViewPort(true);s.setLoadWithOverviewMode(true);s.setBuiltInZoomControls(true);s.setDisplayZoomControls(false);
 CookieManager.getInstance().setAcceptThirdPartyCookies(w,false);
 w.setWebChromeClient(new WebChromeClient(){public void onProgressChanged(WebView v,int x){progress.setProgress(x);progress.setVisibility(x<100?View.VISIBLE:View.INVISIBLE);}});
 w.setWebViewClient(new WebViewClient(){
 public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){if(!r.isForMainFrame())return false; Uri dest=r.getUrl();if(allowed(dest))return false;
 if(r.hasGesture()&&"https".equals(dest.getScheme()))external(dest.toString());else fail();return true;}
 public void onPageStarted(WebView v,String s,android.graphics.Bitmap f){notice.setVisibility(View.GONE);Uri dest=Uri.parse(s);if(!allowed(dest)){v.stopLoading();fail();return;}title.setText(dest.getHost());}
 public void onReceivedError(WebView v,WebResourceRequest r,WebResourceError e){if(r.isForMainFrame())fail();}
 public void onReceivedHttpError(WebView v,WebResourceRequest r,WebResourceResponse e){if(r.isForMainFrame())fail();}
 });if(b==null||w.restoreState(b)==null)w.loadUrl(home);
 }
 void fail(){notice.setText("صفحه باز نشد. تازه‌سازی یا مرورگر را امتحان کن.");notice.setVisibility(View.VISIBLE);}
 public void onSaveInstanceState(Bundle b){super.onSaveInstanceState(b);if(w!=null)w.saveState(b);}
 public void onBackPressed(){if(w!=null&&w.canGoBack())w.goBack();else finish();}
 public void onDestroy(){if(w!=null){((ViewGroup)w.getParent()).removeView(w);w.destroy();}super.onDestroy();}
}
