package ir.arzyndev.teamyar;
import android.app.*;import android.os.*;import android.view.*;import android.webkit.*;import android.content.*;import android.net.Uri;
public class Main extends Activity{
WebView w;

private android.graphics.Bitmap card;
private void notice(String t){android.widget.Toast.makeText(this,t,android.widget.Toast.LENGTH_LONG).show();}
private void saveCard(){
 if(card!=null)return;
 w.evaluateJavascript("captureBounds()",json->{
  try{
   org.json.JSONArray r=new org.json.JSONArray(json);
   double density=w.getWidth()/r.getDouble(4);
   float scale=(float)Math.min(3,1200/(density*r.getDouble(2)));
   int width=(int)Math.round(scale*density*r.getDouble(2)),height=(int)Math.round(scale*density*r.getDouble(3));
   if(width<1||height<1||width>1200||height>6000)throw new IllegalArgumentException();
   card=android.graphics.Bitmap.createBitmap(width,height,android.graphics.Bitmap.Config.ARGB_8888);
   android.graphics.Canvas c=new android.graphics.Canvas(card);
   c.scale(scale,scale);
   c.translate((float)(-density*r.getDouble(0)-w.getScrollX()),(float)(-density*r.getDouble(1)-w.getScrollY()));
   w.draw(c);
   startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
     .setType("image/png").putExtra(Intent.EXTRA_TITLE,"Brawlino-"+System.currentTimeMillis()+".png"),15);
  }catch(Exception e){card=null;notice("ساخت تصویر ممکن نشد");}
  finally{w.evaluateJavascript("document.body.classList.remove('taking15')",null);}
 });
}
protected void onActivityResult(int request,int result,Intent data){
 super.onActivityResult(request,result,data);
 if(request!=15)return;
 final android.graphics.Bitmap image=card;card=null;
 if(result!=RESULT_OK||data==null||data.getData()==null)return;
 if(image==null){notice("لطفاً دوباره ذخیره کن");return;}
 new Thread(()->{
  try(java.io.OutputStream stream=getContentResolver().openOutputStream(data.getData(),"wt")){
   if(stream==null||!image.compress(android.graphics.Bitmap.CompressFormat.PNG,100,stream))throw new java.io.IOException();
  }catch(Exception e){runOnUiThread(()->notice("ذخیره تصویر انجام نشد"));return;}
  finally{image.recycle();}
  runOnUiThread(()->notice("تصویر کارت ذخیره شد"));
 }).start();
}
public void onCreate(Bundle b){super.onCreate(b);
WebView.enableSlowWholeDocumentDraw();w=new WebView(this);w.setBackgroundColor(0xff101322);android.widget.FrameLayout root=new android.widget.FrameLayout(this);root.addView(w,-1,-1);setContentView(root);
if(Build.VERSION.SDK_INT>=30){getWindow().setDecorFitsSystemWindows(false);root.setOnApplyWindowInsetsListener((v,i)->{android.graphics.Insets a=i.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());v.setPadding(a.left,a.top,a.right,a.bottom);return WindowInsets.CONSUMED;});}
WebSettings s=w.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);
w.setWebViewClient(new WebViewClient(){
public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){Uri u=r.getUrl();if(r.isForMainFrame()&&r.hasGesture()&&"brawlino://save-card".equals(u.toString())){saveCard();return true;}if(r.isForMainFrame()&&r.hasGesture()&&Tools.allowed(u)){startActivity(new Intent(Main.this,Tools.class).setData(u));return true;}if("https".equals(u.getScheme())&&r.hasGesture())try{startActivity(new Intent(Intent.ACTION_VIEW,u));}catch(Exception e){}return true;}
});
try{java.io.InputStream in=getAssets().open("index.html");java.util.Scanner sc=new java.util.Scanner(in,"UTF-8").useDelimiter("\\A");w.loadDataWithBaseURL("https://teamyar.invalid/",sc.next(),"text/html","UTF-8",null);sc.close();}catch(Exception e){throw new RuntimeException(e);}
}
public void onBackPressed(){w.evaluateJavascript("back()",r->{if(!"true".equals(r))finish();});}
}
