#!/usr/bin/env python3
"""snd.py FILES...  length, rate, channels, codec, bitrate, peak and mean loudness by ffprobe/ffmpeg. Run with python3 -I"""
import sys, json, subprocess, os, re
for p in sys.argv[1:]:
    try:
        j=json.loads(subprocess.run(['ffprobe','-v','error','-show_entries','stream=codec_name,sample_rate,channels,bits_per_sample:format=duration,bit_rate','-of','json','-i',p],capture_output=True,text=True,timeout=60).stdout)
        s=[x for x in j['streams'] if x.get('sample_rate')][0]
        e=subprocess.run(['ffmpeg','-hide_banner','-nostdin','-i',p,'-af','volumedetect','-f','null','-'],capture_output=True,text=True,timeout=120).stderr
        mx=re.search(r'max_volume: (\S+)',e); mn=re.search(r'mean_volume: (\S+)',e)
        print(f"{os.path.basename(p)[:58]:58} {float(j['format']['duration']):7.2f}s {s['sample_rate']}Hz {s['channels']}ch {s['codec_name']:10} {int(j['format'].get('bit_rate') or 0)//1000:5}k peak {mx.group(1) if mx else '?'} mean {mn.group(1) if mn else '?'}")
    except Exception as ex: print('ERR',p,ex)
