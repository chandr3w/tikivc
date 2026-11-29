"""Release checks for the scope, vote arithmetic and governing rules in the 2026 edition."""
import json
import sys
from pathlib import Path

def validate(data):
    states={s["state"]:s for s in data["states"]}
    assert len(data["states"]) == len(states) == 50
    views={"government","governor","house","senate","us_senate"}
    total_senate = total_governor = 0
    for code,state in states.items():
        assert set(state["views"]) == views,code
        races=state["us_senate_record"]["races"]
        total_senate+=len(races)
        senate_map=state["views"]["us_senate"]
        if races:
            assert all(r["outcome"]==senate_map["category"] for r in races),code
            assert senate_map["hatched"]==any("flip" in r["outcome"].lower() for r in races),code
        else:
            assert senate_map["party"]=="neutral",code
        records=list(races)
        gov=state.get("governor_election")
        if gov:
            total_governor+=1
            records.append(gov)
            assert gov["winner"]["name"]==state["governor"]["name"],code
        for race in records:
            key=(code,race.get("kind","governor"))
            w,r=race["winner"]["votes"],race["runner_up"]["votes"]
            n=race["vote_total"]
            assert n>=w+r and w>=r and w-r==race["margin_votes"],key
            assert abs((w-r)*100/n-race["margin_pp"])<=0.0051,key
            assert race["sources"] and race["status"],key
    assert (total_senate,total_governor)==(35,36)
    governor=states["AL"]["governor_election"]
    assert (governor["runner_up"]["votes"],governor["margin_votes"])==(806868,66042)
    alaska=states["AK"]["chambers"]
    assert all(c["rule"]["joint_threshold"]==40 and c["threshold"] is None for c in alaska)
    nebraska=states["NE"]["chambers"]
    assert len(nebraska)==1 and nebraska[0]["controller"]=="Nonpartisan"
    assert all(c["coalition_composition"]["progressive"]>0 for c in states["VT"]["chambers"])
    print("Verified 50 states, 250 state views, 71 result records and Alaska, Nebraska and Vermont rules.")
if __name__=="__main__":
    validate(json.loads(Path(sys.argv[1]).read_text()))
