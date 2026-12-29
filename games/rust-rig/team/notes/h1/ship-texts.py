R='/home/user/rust-rig/games/rust-rig/'
import hashlib,subprocess
md=hashlib.md5(open(R+'test/out/game.html','rb').read()).hexdigest()
now=subprocess.run(['date','-u','+%H:%M'],capture_output=True,text=True).stdout.strip()
p=R+'HANDOFF.md'; s=open(p).read()
i=s.index("| **H1 real hands** (the owner"); k=s.index("\n",i)
s=s[:i]+f"| **H1 real hands** (the owner on 29 Dec: \"make it real\") | plan and review `PLAN_HANDS.md`, sheet old against new `team/notes/h1/old-new-final.jpg`, notes `team/notes/hands.md` | **done, in `main` and in the game link 29 Dec {now} UTC.** Left over: a friend's left hand lies flat under the shotgun; no fitted hold yet for tyre, engine, battery, lamp, saw, extinguisher (comes with A1); a breaker has not been at it; cost of a turn on a quiet machine; what the owner says about it |"+s[k:]
i=s.index("## The state that is out (29 Dec, 17:22 UTC)"); j=s.index("**For an update of the game link:**",i)
s=s[:i]+f"""## The state that is out (29 Dec, {now} UTC)
`main`, `index.html` and the artifact have the same build (md5 {md}). All test runs green on it (`bash test/all.sh`, 15 to 20 minutes when the machine is not full).
New in it: the truck (F1), a pause that is really silent, new hands, sleeves and grips (H1), helping somebody up with a hand on each shoulder, and pushing for 99 seconds no longer stops the game.
Open: 1. GitHub's run of the truck build was red, only because `frame.cjs` waited 30 seconds for the page (150 now). NOT CHECKED: whether the game opens slower since the truck; measure the time until the menu, a4aa401 against now, on a quiet machine. 2. `camp.cjs` was red once in six runs, see MISTAKES 20.

"""+s[j:]
open(p,'w').write(s)
p=R+'CHANGES.md'; s=open(p).read()
s=s.replace("## 29 Dec\n\n","## 29 Dec\n\n**Your hands look real.** Leather gloves with seams, bare fingers with nails, a jacket sleeve with folds and a button. They close round every gun, the wheel, the wrench, the bandage, the tin and the door handle instead of hanging beside it. The others have them too.\n\n**You take a friend by the shoulders to help them up.** You go down on a knee close beside them and see both your hands on them. Before, your hands hung in the air 10 to 30 cm above them.\n\n**The game no longer stops** when you push the truck for 99 seconds without letting go.\n\n",1)
open(p,'w').write(s)
p=R+'PLAN4.md'; s=open(p).read()
s=s.replace("| **H1** | Own arms and hands: sleeves with folds, real hands | looks, said 5 times | |","| **H1** | Own arms and hands: sleeves with folds, real hands | looks, said 6 times | **done 29 Dec**, `PLAN_HANDS.md` |",1)
open(p,'w').write(s)
