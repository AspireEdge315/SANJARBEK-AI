
<!DOCTYPE html>
<html lang="uz">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>SANJARBEK AI</title>
<style>
*{box-sizing:border-box}
body{
 margin:0;background:#0b1020;color:white;
 font-family:Arial,sans-serif;
 display:flex;justify-content:center;min-height:100vh
}
.app{width:100%;max-width:850px;display:flex;flex-direction:column;padding:20px}
header{text-align:center;padding:25px}
.logo{font-size:32px;font-weight:bold;color:#64a8ff}
header p{color:#9ba9c5}
#chat{flex:1;overflow-y:auto;padding:10px}
.msg{padding:14px 17px;margin:12px 0;border-radius:16px;
 max-width:85%;line-height:1.6;white-space:pre-wrap}
.user{background:#2459a6;margin-left:auto}
.bot{background:#1b2740;margin-right:auto}
form{display:flex;gap:10px;padding:15px 0}
input{flex:1;min-width:0;padding:16px;border-radius:14px;
 border:1px solid #344766;background:#172238;color:white;font-size:16px}
button{padding:0 22px;border:0;border-radius:14px;
 background:#3478e5;color:white;font-size:16px;cursor:pointer}
button:disabled{opacity:.5}
footer{text-align:center;color:#77849e;font-size:12px;padding:12px}
</style>
</head>
<body>
<div class="app">
<header>
<div class="logo">✦ SANJARBEK AI</div>
<p>Sizning aqlli AI yordamchingiz</p>
</header>

<div id="chat">
<div class="msg bot">Assalomu alaykum! SANJARBEK AI ga xush kelibsiz! 😊
Menga istalgan savolingizni yozing.</div>
</div>

<form id="form">
<input id="message" placeholder="Savolingizni yozing..." autocomplete="off">
<button id="send" type="submit">Yuborish</button>
</form>
<footer>Powered by Gemini AI · SANJARBEK AI</footer>
</div>

<script>
const form=document.getElementById("form");
const input=document.getElementById("message");
const chat=document.getElementById("chat");
const send=document.getElementById("send");
let history=[];

function addMessage(text,type){
 const div=document.createElement("div");
 div.className="msg "+type;
 div.textContent=text;
 chat.appendChild(div);
 chat.scrollTop=chat.scrollHeight;
}

form.addEventListener("submit",async(e)=>{
 e.preventDefault();
 const message=input.value.trim();
 if(!message)return;

 addMessage(message,"user");
 input.value="";
 send.disabled=true;
 send.textContent="...";

 const loading=document.createElement("div");
 loading.className="msg bot";
 loading.textContent="SANJARBEK AI javob tayyorlamoqda...";
 chat.appendChild(loading);

 try{
  const response=await fetch("/api/chat",{
   method:"POST",
   headers:{"Content-Type":"application/json"},
   body:JSON.stringify({message,history})
  });

  const data=await response.json();
  loading.remove();

  if(!response.ok)throw new Error(data.error||"Xatolik yuz berdi.");

  addMessage(data.reply,"bot");
  history.push(
   {role:"user",text:message},
   {role:"model",text:data.reply}
  );
  history=history.slice(-10);

 }catch(error){
  loading.remove();
  addMessage("Xatolik: "+error.message,"bot");
 }
 send.disabled=false;
 send.textContent="Yuborish";
 input.focus();
});
</script>
</body>
</html>
