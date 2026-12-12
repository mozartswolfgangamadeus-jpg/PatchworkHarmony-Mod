const http = require("http");
const fs = require("fs");
const path = require("path");

const root = process.cwd();
const logDir = path.join(root, "logs");
fs.mkdirSync(logDir, {recursive:true});

const mime = {
  ".html":"text/html",
  ".js":"application/javascript",
  ".css":"text/css",
  ".png":"image/png",
  ".jpg":"image/jpeg",
  ".json":"application/json",
  ".mp3":"audio/mpeg",
  ".ogg":"audio/ogg"
};

http.createServer((req,res) => {
  if (req.method === "POST" && req.url === "/__debug") {
    let body = "";
    req.on("data", chunk => body += chunk);
    req.on("end", () => {
      try {
        const data = JSON.parse(body);
        const line = `[${new Date().toISOString()}] ${JSON.stringify(data)}`;
        console.log(line);
        fs.appendFileSync(path.join(logDir,"ph-debug.log"),line+"\n");
      } catch(e) {
        console.log("DEBUG PARSE ERROR:",e.message);
      }
      res.writeHead(200,{"Access-Control-Allow-Origin":"*"});
      res.end("OK");
    });
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url,"http://localhost").pathname);
  } catch(e) {
    res.writeHead(400); return res.end();
  }

  let file = path.resolve(root, "." + (pathname === "/" ? "/index.html" : pathname));

  if (file !== root && !file.startsWith(root + path.sep)) {
    res.writeHead(403); return res.end();
  }

  fs.readFile(file,(err,data) => {
    if(err) {
      res.writeHead(404); return res.end("Not found: "+pathname);
    }
    res.writeHead(200,{
      "Content-Type":mime[path.extname(file)] || "application/octet-stream",
      "Cache-Control":"no-store"
    });
    res.end(data);
  });
}).listen(8159,"0.0.0.0",() => {
  console.log("PATCHWORK DEBUG SERVER: http://127.0.0.1:8159");
  console.log("DANG CHO LOG TU GAME...");
});
