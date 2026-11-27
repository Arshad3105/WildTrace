from flask import Flask, render_template, request, jsonify, send_file
from flask_cors import CORS
from pathlib import Path
import sqlite3, uuid, io, csv, threading
from datetime import datetime, timezone
from PIL import Image, ImageOps
from wildlife import load_model, predict, ANIMALS, WEIGHTS, CONF
app=Flask(__name__)
CORS(app, origins=["http://localhost:3000", "http://127.0.0.1:3000"])
app.config['MAX_CONTENT_LENGTH']=10*1024*1024
ROOT=Path(__file__).resolve().parent
CAP=ROOT/'static'/'captures'; CAP.mkdir(parents=True,exist_ok=True)
DB=ROOT/'wildtrace.db'
lock=threading.Lock(); model=None
def connect():
    c=sqlite3.connect(DB); c.row_factory=sqlite3.Row; return c
with connect() as c:
    c.execute('CREATE TABLE IF NOT EXISTS detections (id TEXT PRIMARY KEY, species TEXT, confidence REAL, camera TEXT, time TEXT, image TEXT)')
@app.get('/')
def home(): return jsonify(service='WildTrace', model=WEIGHTS, ready=model is not None)
@app.get('/api/model')
def model_info(): return jsonify(model=WEIGHTS, candidate_labels=list(ANIMALS) if 'world' in WEIGHTS.lower() else [], threshold=CONF, loaded=model is not None)
@app.get('/api/records')
def records():
    with connect() as c: return jsonify([dict(r) for r in c.execute('SELECT * FROM detections ORDER BY time DESC')])
@app.post('/api/detect')
def detect():
    global model
    try:
        img=ImageOps.exif_transpose(Image.open(request.files['image'].stream)).convert('RGB'); img.thumbnail((1280,1280))
        with lock:
            if model is None: model=load_model()
            boxes=predict(model,img)
        saved=[]
        mode=request.form.get('save','none')
        if mode=='manual' or (mode=='auto' and boxes):
            uid=uuid.uuid4().hex; filename=uid+'.jpg'; img.save(CAP/filename,quality=90)
            best=max(boxes,key=lambda b:b['confidence']) if boxes else {'species':'Unidentified','confidence':0}
            row={'id':uid,'species':best['species'],'confidence':best['confidence'],'camera':request.form.get('camera','Local webcam')[:100],'time':datetime.now(timezone.utc).isoformat(),'image':'/static/captures/'+filename}
            with connect() as c: c.execute('INSERT INTO detections VALUES (:id,:species,:confidence,:camera,:time,:image)',row)
            saved.append(row)
        return jsonify(boxes=boxes,saved=saved)
    except Exception as e: return jsonify(error=str(e)),400
@app.get('/api/report')
def report():
    with connect() as c: rows=c.execute('SELECT * FROM detections ORDER BY time DESC').fetchall()
    out=io.StringIO(); w=csv.writer(out); w.writerow(['id','species','confidence','camera','time','image']); w.writerows([tuple(r) for r in rows]); return send_file(io.BytesIO(out.getvalue().encode()),mimetype='text/csv',as_attachment=True,download_name='wildtrace-report.csv')
if __name__=='__main__': app.run(host='127.0.0.1',port=5000,debug=False)
