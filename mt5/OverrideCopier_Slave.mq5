//+------------------------------------------------------------------+
//| OverrideCopier_Slave.mq5 — FOMO.DESK Trade Copier (compte Esclave) |
//| Lit les signaux du Maître (dossier commun MetaTrader) et les      |
//| exécute avec la taille de lot propre à ce compte.                 |
//+------------------------------------------------------------------+
#property version "8.46"
#include <Trade/Trade.mqh>
input string API_URL  = "https://faucondev-fomodesk.157-180-44-243.sslip.io";   // FOMO.DESK
input string FOMO_KEY = "COLLEZ_ICI_VOTRE_CLE_fdk_";   // clé FOMO.DESK (Paramètres > Connecteur Claude)
input string CHANNEL  = "fomo_copier";   // nom du canal partagé (dossier commun MetaTrader)
input int    SYNC_SECONDS = 60;          // envoi du compte à FOMO.DESK

string Hdr(){ return "Content-Type: application/json\r\nAuthorization: Bearer "+FOMO_KEY+"\r\n"; }
int Http(string method,string path,string body,string &resp){
   char d[],r[]; string rh; resp="";
   if(StringLen(body)>0) StringToCharArray(body,d,0,StringLen(body),CP_UTF8); else ArrayResize(d,0);
   int code=WebRequest(method,API_URL+path,Hdr(),8000,d,r,rh);
   if(code==-1){ int e=GetLastError(); int b=Bridge(method,path,body,resp); if(b>0) return b;
      static datetime warned=0; if(TimeLocal()-warned>600){ warned=TimeLocal(); Print("FOMO.DESK : WebRequest refusé (",e,"). Ajoutez ",API_URL," dans Outils > Options > Expert Advisors."); } return -1; }
   resp=CharArrayToString(r,0,WHOLE_ARRAY,CP_UTF8); return code;
}
/* v8.49 : terminal hébergé (provisionneur FOMO.DESK sur la même machine) — sans WebRequest, les échanges passent par le dossier commun */
int Bridge(string method,string path,string body,string &resp){
   string lg=IntegerToString(AccountInfoInteger(ACCOUNT_LOGIN)); resp="";
   if(!FileIsExist("fomo_bridge\\host.txt",FILE_COMMON)) return -1;
   if(method=="GET"){ int h=FileOpen("fomo_bridge\\cfg_"+lg+".json",FILE_READ|FILE_TXT|FILE_ANSI|FILE_COMMON|FILE_SHARE_READ|FILE_SHARE_WRITE,'\t',CP_UTF8);
      if(h==INVALID_HANDLE) return -1; while(!FileIsEnding(h)) resp+=FileReadString(h); FileClose(h); return StringLen(resp)>2?200:-1; }
   static int n=0; n++; string f="fomo_bridge\\out_"+lg+"_"+IntegerToString((long)GetTickCount64())+"_"+IntegerToString(n);
   int h=FileOpen(f+".tmp",FILE_WRITE|FILE_TXT|FILE_ANSI|FILE_COMMON,'\t',CP_UTF8); if(h==INVALID_HANDLE) return -1;
   FileWriteString(h,method+"\n"+path+"\n"+body); FileClose(h);
   if(!FileMove(f+".tmp",FILE_COMMON,f+".req",FILE_COMMON|FILE_REWRITE)) return -1;
   resp="{\"ok\":true,\"bridge\":true}"; return 200;
}
string JVal(string j,string k){
   int p=StringFind(j,"\""+k+"\":"); if(p<0) return "";
   p+=StringLen(k)+3; while(p<StringLen(j) && StringGetCharacter(j,p)==' ') p++;
   if(StringGetCharacter(j,p)=='"'){ int e=StringFind(j,"\"",p+1); return e<0?"":StringSubstr(j,p+1,e-p-1); }
   int e=p; while(e<StringLen(j)){ ushort c=StringGetCharacter(j,e); if(c==',' || c=='}' || c==']') break; e++; }
   string v=StringSubstr(j,p,e-p); StringTrimLeft(v); StringTrimRight(v); return v;
}
string Esc(string s){ StringReplace(s,"\\","\\\\"); StringReplace(s,"\"","\\\""); return s; }
string Iso(datetime t){ datetime u=t-(TimeTradeServer()-TimeGMT()); string s=TimeToString(u,TIME_DATE|TIME_SECONDS); StringReplace(s,".","-"); StringReplace(s," ","T"); return s+"Z"; }
string N(double v,int dg=5){ return DoubleToString(v,dg); }

/* envoi du compte (solde, positions, historique des 2 derniers jours) : exposition, résultat du jour et limite de perte */
void SyncAccount(){
   string pos="";
   for(int i=PositionsTotal()-1;i>=0;i--){ ulong t=PositionGetTicket(i); if(!PositionSelectByTicket(t)) continue;
      if(pos!="") pos+=",";
      pos+="{\"ticket\":"+IntegerToString((long)t)+",\"symbol\":\""+Esc(PositionGetString(POSITION_SYMBOL))+"\",\"side\":\""+(PositionGetInteger(POSITION_TYPE)==POSITION_TYPE_BUY?"buy":"sell")+"\",\"volume\":"+N(PositionGetDouble(POSITION_VOLUME),2)
          +",\"open_price\":"+N(PositionGetDouble(POSITION_PRICE_OPEN))+",\"current_price\":"+N(PositionGetDouble(POSITION_PRICE_CURRENT))+",\"stop_loss\":"+N(PositionGetDouble(POSITION_SL))+",\"take_profit\":"+N(PositionGetDouble(POSITION_TP))
          +",\"swap\":"+N(PositionGetDouble(POSITION_SWAP),2)+",\"profit\":"+N(PositionGetDouble(POSITION_PROFIT),2)+",\"opened_at\":\""+Iso((datetime)PositionGetInteger(POSITION_TIME))+"\"}"; }
   string hist=""; datetime to=TimeCurrent()+86400, from=TimeCurrent()-2*86400;
   if(HistorySelect(from,to)){ for(int i=HistoryDealsTotal()-1;i>=0;i--){ ulong d=HistoryDealGetTicket(i); long en=HistoryDealGetInteger(d,DEAL_ENTRY), ty=HistoryDealGetInteger(d,DEAL_TYPE);
      if((en!=DEAL_ENTRY_OUT && en!=DEAL_ENTRY_INOUT && en!=DEAL_ENTRY_OUT_BY) || (ty!=DEAL_TYPE_BUY && ty!=DEAL_TYPE_SELL)) continue;
      if(hist!="") hist+=",";
      hist+="{\"ticket\":"+IntegerToString((long)d)+",\"symbol\":\""+Esc(HistoryDealGetString(d,DEAL_SYMBOL))+"\",\"side\":\""+(ty==DEAL_TYPE_BUY?"sell":"buy")+"\",\"volume\":"+N(HistoryDealGetDouble(d,DEAL_VOLUME),2)
           +",\"close_price\":"+N(HistoryDealGetDouble(d,DEAL_PRICE))+",\"commission\":"+N(HistoryDealGetDouble(d,DEAL_COMMISSION),2)+",\"swap\":"+N(HistoryDealGetDouble(d,DEAL_SWAP),2)
           +",\"profit\":"+N(HistoryDealGetDouble(d,DEAL_PROFIT),2)+",\"closed_at\":\""+Iso((datetime)HistoryDealGetInteger(d,DEAL_TIME))+"\"}"; } }
   string b="{\"account\":{\"platform\":\"MT5\",\"login\":\""+IntegerToString(AccountInfoInteger(ACCOUNT_LOGIN))+"\",\"server\":\""+Esc(AccountInfoString(ACCOUNT_SERVER))+"\",\"broker\":\""+Esc(AccountInfoString(ACCOUNT_COMPANY))
      +"\",\"currency\":\""+AccountInfoString(ACCOUNT_CURRENCY)+"\",\"balance\":"+N(AccountInfoDouble(ACCOUNT_BALANCE),2)+",\"equity\":"+N(AccountInfoDouble(ACCOUNT_EQUITY),2)+",\"margin\":"+N(AccountInfoDouble(ACCOUNT_MARGIN),2)
      +",\"free_margin\":"+N(AccountInfoDouble(ACCOUNT_MARGIN_FREE),2)+",\"leverage\":"+IntegerToString(AccountInfoInteger(ACCOUNT_LEVERAGE))+"},\"positions\":["+pos+"],\"history\":["+hist+"]}";
   string r; int c=Http("POST","/api/v1/trading/mt-sync",b,r); if(c!=200) Print("FOMO.DESK synchro : HTTP ",c," ",StringSubstr(r,0,160));
}
input long MAGIC = 20261202;             // identifiant des ordres copiés
CTrade trade;
string c_master=""; bool c_open=false; string c_role=""; double c_risk=1, c_fixed=0.01, c_ratio=1; string c_mode="risk_percent"; bool c_sltp=true; string c_map="", c_suffix=""; int c_slip=30;
datetime g_cfg=0, g_sync=0; long g_off=-1; string g_logs="";
int OnInit(){ if(StringFind(FOMO_KEY,"fdk_")!=0 && StringFind(FOMO_KEY,"fda_")!=0){ Alert("FOMO.DESK : renseignez FOMO_KEY"); return INIT_PARAMETERS_INCORRECT; }
   trade.SetExpertMagicNumber(MAGIC); Config(); SyncAccount(); g_off=FileEnd(); EventSetMillisecondTimer(300); return INIT_SUCCEEDED; }
void OnDeinit(const int r){ EventKillTimer(); Flush(); }
long FileEnd(){ int h=FileOpen(CHANNEL+"_signals.csv",FILE_READ|FILE_TXT|FILE_ANSI|FILE_COMMON|FILE_SHARE_READ|FILE_SHARE_WRITE); if(h==INVALID_HANDLE) return 0; long s=(long)FileSize(h); FileClose(h); return s; }
void Config(){ string r; if(Http("GET","/api/v1/trading/copy-config?login="+IntegerToString(AccountInfoInteger(ACCOUNT_LOGIN)),"",r)==200){
   c_role=JVal(r,"role"); c_master=JVal(r,"master_login"); c_open=(JVal(r,"copy_open")=="true") && c_role=="slave"; c_mode=JVal(r,"lot_mode"); c_risk=StringToDouble(JVal(r,"risk_percent"));
   c_fixed=StringToDouble(JVal(r,"fixed_lot")); c_ratio=StringToDouble(JVal(r,"equity_ratio")); c_sltp=JVal(r,"copy_sl_tp")=="1"; c_map=JVal(r,"symbol_map"); c_suffix=JVal(r,"symbol_suffix"); c_slip=(int)StringToInteger(JVal(r,"max_slippage_points"));
   if(c_role!="slave") Print("FOMO.DESK : ce compte n'est pas désigné Esclave (rôle : ",c_role,"). Les nouveaux ordres ne sont pas copiés."); }
   g_cfg=TimeLocal(); }
void Log(string json){ if(g_logs!="") g_logs+=","; g_logs+=json; }
void Flush(){ if(g_logs=="") return; string r; Http("POST","/api/v1/trading/copy-log","{\"events\":["+g_logs+"]}",r); g_logs=""; }
string MapSym(string s){
   string m=c_map; string parts[]; int n=StringSplit(m,';',parts);
   for(int i=0;i<n;i++){ string kv[]; if(StringSplit(parts[i],'=',kv)==2){ StringTrimLeft(kv[0]); StringTrimRight(kv[0]); StringTrimLeft(kv[1]); StringTrimRight(kv[1]); if(kv[0]==s) return kv[1]; } }
   return s+c_suffix;
}
ulong Find(ulong mpos){ string tag="FD#"+IntegerToString((long)mpos);
   for(int i=PositionsTotal()-1;i>=0;i--){ ulong t=PositionGetTicket(i); if(PositionSelectByTicket(t) && PositionGetInteger(POSITION_MAGIC)==MAGIC && PositionGetString(POSITION_COMMENT)==tag) return t; } return 0; }
double NormLot(string sym,double lot){ double st=SymbolInfoDouble(sym,SYMBOL_VOLUME_STEP), mn=SymbolInfoDouble(sym,SYMBOL_VOLUME_MIN), mx=SymbolInfoDouble(sym,SYMBOL_VOLUME_MAX);
   if(st<=0) st=0.01; lot=MathFloor(lot/st+1e-9)*st; if(lot>mx) lot=mx; if(lot<mn) return 0; return NormalizeDouble(lot,2); }
string Ev(string act,string mt,string ml,string sym,string ss,string side,double mlot,double lot,double sl,double tp,double px,string st,string err,ulong tk,long lat){
   return "{\"action\":\""+act+"\",\"master_ticket\":\""+mt+"\",\"master_login\":\""+ml+"\",\"slave_login\":\""+IntegerToString(AccountInfoInteger(ACCOUNT_LOGIN))+"\",\"symbol\":\""+Esc(sym)+"\",\"slave_symbol\":\""+Esc(ss)
     +"\",\"side\":\""+side+"\",\"master_lot\":"+N(mlot,2)+",\"lot\":"+N(lot,2)+",\"sl\":"+N(sl)+",\"tp\":"+N(tp)+",\"price\":"+N(px)+",\"status\":\""+st+"\",\"error\":\""+Esc(err)+"\",\"slave_ticket\":\""+IntegerToString((long)tk)+"\",\"latency_ms\":"+IntegerToString(lat)+"}"; }
void Handle(string line){
   string f[]; if(StringSplit(line,';',f)<13) return;
   string act=f[2], mpos=f[3], sym=f[4], side=f[5], mlogin=f[11]; double mvol=StringToDouble(f[6]), px=StringToDouble(f[7]), sl=StringToDouble(f[8]), tp=StringToDouble(f[9]), meq=StringToDouble(f[10]), rem=StringToDouble(f[12]);
   long lat=(long)((TimeGMT()-(datetime)StringToInteger(f[1]))*1000);
   if(c_master=="" || mlogin!=c_master) return;                                      // signal d'un autre compte que le Maître désigné
   if(IntegerToString(AccountInfoInteger(ACCOUNT_LOGIN))==mlogin) return;            // jamais sur le Maître lui-même
   string ss=MapSym(sym); ulong mine=Find((ulong)StringToInteger(mpos));
   if(act=="OPEN"){
      if(!c_open){ Log(Ev(act,mpos,mlogin,sym,ss,side,mvol,0,sl,tp,px,"skipped","copie en pause (compte, pause globale ou limite de perte)",0,lat)); return; }
      if(mine>0) return;
      if(!SymbolSelect(ss,true)){ Log(Ev(act,mpos,mlogin,sym,ss,side,mvol,0,sl,tp,px,"error","symbole introuvable chez ce courtier : ajoutez une correspondance",0,lat)); return; }
      double now=side=="buy"?SymbolInfoDouble(ss,SYMBOL_ASK):SymbolInfoDouble(ss,SYMBOL_BID), pt=SymbolInfoDouble(ss,SYMBOL_POINT);
      if(pt>0 && c_slip>0 && MathAbs(now-px)/pt>c_slip){ Log(Ev(act,mpos,mlogin,sym,ss,side,mvol,0,sl,tp,now,"skipped","écart de prix "+N(MathAbs(now-px)/pt,0)+" pts au-delà de "+IntegerToString(c_slip),0,lat)); return; }
      double lot=0;
      if(c_mode=="fixed") lot=c_fixed;
      else if(c_mode=="equity_ratio"){ if(meq>0) lot=mvol*AccountInfoDouble(ACCOUNT_EQUITY)/meq*c_ratio; }
      else { if(sl<=0){ Log(Ev(act,mpos,mlogin,sym,ss,side,mvol,0,sl,tp,now,"skipped","ordre sans SL : le mode % du capital a besoin d'un stop",0,lat)); return; }
         double pl=0; if(!OrderCalcProfit(side=="buy"?ORDER_TYPE_BUY:ORDER_TYPE_SELL,ss,1.0,now,sl,pl) || pl>=0){ Log(Ev(act,mpos,mlogin,sym,ss,side,mvol,0,sl,tp,now,"error","stop du mauvais côté du prix ou calcul impossible",0,lat)); return; }
         lot=AccountInfoDouble(ACCOUNT_EQUITY)*c_risk/100.0/(-pl); }
      lot=NormLot(ss,lot);
      if(lot<=0){ Log(Ev(act,mpos,mlogin,sym,ss,side,mvol,0,sl,tp,now,"skipped","lot calculé sous le minimum du courtier",0,lat)); return; }
      double s2=c_sltp?sl:0, t2=c_sltp?tp:0; trade.SetDeviationInPoints(c_slip>0?c_slip:30);
      bool ok=side=="buy"?trade.Buy(lot,ss,0,s2,t2,"FD#"+mpos):trade.Sell(lot,ss,0,s2,t2,"FD#"+mpos);
      Log(Ev(act,mpos,mlogin,sym,ss,side,mvol,lot,s2,t2,now,ok?"ok":"error",ok?"":trade.ResultRetcodeDescription(),ok?trade.ResultOrder():0,lat));
   }
   else if(act=="MODIFY"){ if(mine==0 || !c_sltp) return; bool ok=trade.PositionModify(mine,sl,tp);
      Log(Ev(act,mpos,mlogin,sym,ss,side,mvol,0,sl,tp,px,ok?"ok":"error",ok?"":trade.ResultRetcodeDescription(),mine,lat)); }
   else if(act=="CLOSE"){ if(mine==0) return; bool ok=trade.PositionClose(mine);
      Log(Ev(act,mpos,mlogin,sym,ss,side,mvol,0,0,0,px,ok?"ok":"error",ok?"":trade.ResultRetcodeDescription(),mine,lat)); }
   else if(act=="PARTIAL"){ if(mine==0 || !PositionSelectByTicket(mine)) return; double frac=mvol/(mvol+rem); double v=NormLot(PositionGetString(POSITION_SYMBOL),PositionGetDouble(POSITION_VOLUME)*frac);
      if(v<=0) return; bool ok=trade.PositionClosePartial(mine,v);
      Log(Ev(act,mpos,mlogin,sym,ss,side,mvol,v,0,0,px,ok?"ok":"error",ok?"":trade.ResultRetcodeDescription(),mine,lat)); }
}
void OnTimer(){
   if(TimeLocal()-g_cfg>=30) Config();
   int h=FileOpen(CHANNEL+"_signals.csv",FILE_READ|FILE_TXT|FILE_ANSI|FILE_COMMON|FILE_SHARE_READ|FILE_SHARE_WRITE);
   if(h!=INVALID_HANDLE){ long sz=(long)FileSize(h); if(g_off<0 || sz<g_off) g_off=sz;
      if(sz>g_off){ FileSeek(h,g_off,SEEK_SET); while(!FileIsEnding(h)){ string ln=FileReadString(h); if(StringLen(ln)>5) Handle(ln); } g_off=(long)FileTell(h); }
      FileClose(h); }
   if(TimeLocal()-g_sync>=SYNC_SECONDS){ SyncAccount(); g_sync=TimeLocal(); }
   Flush();
}
