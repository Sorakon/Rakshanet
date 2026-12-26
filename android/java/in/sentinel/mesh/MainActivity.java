package in.sentinel.mesh;
import android.app.Activity;import android.content.*;import android.location.*;import android.net.wifi.WifiManager;
import android.os.*;import android.webkit.*;import android.media.*;import android.provider.Settings;
import java.io.*;import java.net.*;import java.util.*;import java.util.concurrent.*;
public class MainActivity extends Activity{
 WebView web;DatagramSocket sock;WifiManager.MulticastLock lock;
 final ExecutorService out=Executors.newSingleThreadExecutor();
 final Set<InetAddress> peers=Collections.newSetFromMap(new ConcurrentHashMap<InetAddress,Boolean>());
 final LocationListener loc=new LocationListener(){
  public void onLocationChanged(Location l){js("gps("+l.getLatitude()+","+l.getLongitude()+")");}
  public void onStatusChanged(String p,int s,Bundle b){} public void onProviderEnabled(String p){} public void onProviderDisabled(String p){}};
 void js(final String s){runOnUiThread(new Runnable(){public void run(){web.evaluateJavascript(s,null);}});}
 public void onCreate(Bundle b){super.onCreate(b);getWindow().addFlags(128);
  lock=((WifiManager)getApplicationContext().getSystemService(WIFI_SERVICE)).createMulticastLock("mesh");lock.acquire();
  web=new WebView(this);setContentView(web);WebSettings s=web.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setUserAgentString("DisasterResponseV3/3.0 educational prototype");
  web.setWebChromeClient(new WebChromeClient());
  web.setWebViewClient(new WebViewClient(){public boolean shouldOverrideUrlLoading(WebView v,String u){return true;}});
  web.addJavascriptInterface(this,"Android");
  try{sock=new DatagramSocket(null);sock.setReuseAddress(true);sock.bind(new InetSocketAddress(45454));sock.setBroadcast(true);}catch(Exception e){}
  new Thread(new Runnable(){public void run(){byte[] buf=new byte[8192];while(sock!=null&&!sock.isClosed())try{DatagramPacket p=new DatagramPacket(buf,buf.length);sock.receive(p);peers.add(p.getAddress());
   js("window.rx&&rx("+org.json.JSONObject.quote(new String(p.getData(),0,p.getLength(),"UTF-8"))+")");}catch(Exception e){}}}).start();
  try{InputStream in=getAssets().open("index.html");ByteArrayOutputStream o=new ByteArrayOutputStream();byte[] t=new byte[8192];for(int n;(n=in.read(t))>0;)o.write(t,0,n);
   web.loadDataWithBaseURL("https://sentinel.local/",o.toString("UTF-8"),"text/html","UTF-8",null);}catch(IOException e){}
 }
 @JavascriptInterface public void send(final String s){out.execute(new Runnable(){public void run(){try{
  byte[] d=s.getBytes("UTF-8");Set<InetAddress> t=new HashSet<InetAddress>(peers);t.add(InetAddress.getByName("255.255.255.255"));
  for(NetworkInterface n:Collections.list(NetworkInterface.getNetworkInterfaces()))for(InterfaceAddress a:n.getInterfaceAddresses())if(a.getBroadcast()!=null)t.add(a.getBroadcast());
  for(InetAddress a:t)try{sock.send(new DatagramPacket(d,d.length,a,45454));}catch(Exception e){}}catch(Exception e){}}});}
 @JavascriptInterface public void get(final String id,final String url){new Thread(new Runnable(){public void run(){String r="";try{
  Scanner c=new Scanner(new URL(url).openStream(),"UTF-8").useDelimiter("\\A");r=c.next();c.close();}catch(Exception e){}
  js("got("+org.json.JSONObject.quote(id)+","+org.json.JSONObject.quote(r)+")");}}).start();}
 @JavascriptInterface public void ready(){runOnUiThread(new Runnable(){public void run(){
  if(checkSelfPermission("android.permission.ACCESS_FINE_LOCATION")!=0&&checkSelfPermission("android.permission.ACCESS_COARSE_LOCATION")!=0)requestPermissions(new String[]{"android.permission.ACCESS_FINE_LOCATION","android.permission.ACCESS_COARSE_LOCATION"},1);else locate();}});}
 public void onRequestPermissionsResult(int c,String[] p,int[] g){locate();}
 void locate(){LocationManager m=(LocationManager)getSystemService(LOCATION_SERVICE);for(String p:m.getProviders(true))try{Location l=m.getLastKnownLocation(p);if(l!=null)loc.onLocationChanged(l);m.requestLocationUpdates(p,60000,100,loc);}catch(SecurityException e){}}
 @JavascriptInterface public void alarm(){((Vibrator)getSystemService(VIBRATOR_SERVICE)).vibrate(1500);try{RingtoneManager.getRingtone(this,RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)).play();}catch(Exception e){}}
 @JavascriptInterface public void wifi(){startActivity(new Intent(Settings.ACTION_WIFI_SETTINGS));}
 protected void onDestroy(){super.onDestroy();((LocationManager)getSystemService(LOCATION_SERVICE)).removeUpdates(loc);if(sock!=null)sock.close();lock.release();}
}
