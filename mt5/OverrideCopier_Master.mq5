//+------------------------------------------------------------------+
//| OverrideCopier_Master.mq5 — FOMO.DESK Trade Copier (compte Maître) |
//| Détecte chaque ouverture, modification de SL/TP et fermeture et  |
//| l'écrit dans le dossier commun de MetaTrader, lu par les Esclaves.|
//+------------------------------------------------------------------+
#property version "8.46"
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
string g_role=""; datetime g_cfg=0, g_sync=0;
int OnInit(){ if(StringFind(FOMO_KEY,"fdk_")!=0 && StringFind(FOMO_KEY,"fda_")!=0){ Alert("FOMO.DESK : renseignez FOMO_KEY"); return INIT_PARAMETERS_INCORRECT; } EventSetTimer(1); Config(); SyncAccount(); return INIT_SUCCEEDED; }
void OnDeinit(const int r){ EventKillTimer(); }
void Config(){ string r; if(Http("GET","/api/v1/trading/copy-config?login="+IntegerToString(AccountInfoInteger(ACCOUNT_LOGIN)),"",r)==200){ g_role=JVal(r,"role");
   if(g_role!="master") Print("FOMO.DESK : ce compte n'est pas désigné Maître dans FOMO.DESK (rôle : ",g_role,"). Aucun ordre n'est diffusé."); } g_cfg=TimeLocal(); }
void OnTimer(){ if(TimeLocal()-g_cfg>=30) Config(); if(TimeLocal()-g_sync>=SYNC_SECONDS){ SyncAccount(); g_sync=TimeLocal(); } }
void Emit(string action,ulong pos,string sym,string side,double vol,double price,double sl,double tp,double remaining){
   if(g_role!="master") return;
   int h=FileOpen(CHANNEL+"_signals.csv",FILE_READ|FILE_WRITE|FILE_TXT|FILE_ANSI|FILE_COMMON|FILE_SHARE_READ|FILE_SHARE_WRITE);
   if(h==INVALID_HANDLE){ Print("FOMO.DESK : fichier de signaux inaccessible (",GetLastError(),")"); return; }
   FileSeek(h,0,SEEK_END);
   string line=IntegerToString((long)GetTickCount64())+";"+IntegerToString((long)(TimeGMT()))+";"+action+";"+IntegerToString((long)pos)+";"+sym+";"+side+";"+N(vol,2)+";"+N(price)+";"+N(sl)+";"+N(tp)+";"
      +N(AccountInfoDouble(ACCOUNT_EQUITY),2)+";"+IntegerToString(AccountInfoInteger(ACCOUNT_LOGIN))+";"+N(remaining,2)+"\r\n";
   FileWriteString(h,line); FileClose(h);
   Print("FOMO.DESK Maître : ",action," #",pos," ",sym," ",side," ",N(vol,2));
}
void OnTradeTransaction(const MqlTradeTransaction &tr,const MqlTradeRequest &rq,const MqlTradeResult &rs){
   if(tr.type==TRADE_TRANSACTION_DEAL_ADD){
      if(!HistoryDealSelect(tr.deal)) return;
      long en=HistoryDealGetInteger(tr.deal,DEAL_ENTRY), ty=HistoryDealGetInteger(tr.deal,DEAL_TYPE); if(ty!=DEAL_TYPE_BUY && ty!=DEAL_TYPE_SELL) return;
      ulong pos=(ulong)HistoryDealGetInteger(tr.deal,DEAL_POSITION_ID); string sym=HistoryDealGetString(tr.deal,DEAL_SYMBOL); double vol=HistoryDealGetDouble(tr.deal,DEAL_VOLUME), px=HistoryDealGetDouble(tr.deal,DEAL_PRICE);
      if(en==DEAL_ENTRY_IN){ double sl=0,tp=0; if(PositionSelectByTicket(pos)){ sl=PositionGetDouble(POSITION_SL); tp=PositionGetDouble(POSITION_TP); }
         Emit("OPEN",pos,sym,ty==DEAL_TYPE_BUY?"buy":"sell",vol,px,sl,tp,0); }
      else if(en==DEAL_ENTRY_OUT || en==DEAL_ENTRY_OUT_BY || en==DEAL_ENTRY_INOUT){
         if(PositionSelectByTicket(pos)) Emit("PARTIAL",pos,sym,ty==DEAL_TYPE_BUY?"sell":"buy",vol,px,0,0,PositionGetDouble(POSITION_VOLUME));
         else Emit("CLOSE",pos,sym,ty==DEAL_TYPE_BUY?"sell":"buy",vol,px,0,0,0); }
   }
   else if(tr.type==TRADE_TRANSACTION_POSITION){
      if(PositionSelectByTicket(tr.position)) Emit("MODIFY",tr.position,PositionGetString(POSITION_SYMBOL),PositionGetInteger(POSITION_TYPE)==POSITION_TYPE_BUY?"buy":"sell",PositionGetDouble(POSITION_VOLUME),PositionGetDouble(POSITION_PRICE_OPEN),PositionGetDouble(POSITION_SL),PositionGetDouble(POSITION_TP),0);
   }
}
