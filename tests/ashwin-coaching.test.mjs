import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';
import {fileURLToPath} from 'node:url';
const root = process.env.ASHWIN_TEST_ROOT || fileURLToPath(new URL('../public/ashwin-portal',import.meta.url));
function fixture(saved,remote,coaching=false) {
  const elements=new Map(), store=new Map([['speakers-gym-ashwin-v1',JSON.stringify(saved)]]), calls=[],timers=[],events={};
  const make=()=>({innerHTML:'',textContent:'',value:'',dataset:{},style:{},classList:{add(){},remove(){},toggle(){}},setAttribute(){},removeAttribute(){},addEventListener(type,fn){this[type]=fn;},remove(){},focus(){},scrollIntoView(){},reset(){}});
  const node=selector=>{if(!elements.has(selector))elements.set(selector,make());return elements.get(selector);};
  const env={window:{addEventListener(){},scrollTo(){},confirm:()=>true},document:{querySelector:node,querySelectorAll:()=>[],addEventListener(type,fn){events[type]=fn;},body:make()},localStorage:{getItem:key=>store.get(key)||null,setItem:(key,value)=>store.set(key,value)},location:{hash:'',search:''},URLSearchParams,structuredClone,Date,console,crypto:{randomUUID:()=> 'fixture-id'},setTimeout:(fn,delay)=>{timers.push({fn,delay});return timers.length;},clearTimeout(){},fetch:async(url,options)=>{calls.push({url,options});return {status:remote?200:503,json:async()=>options.method==='GET'?remote:{version:8}};}};
  const context=vm.createContext(env);
  for(const file of ['data.js','lecture-defaults.js',...(coaching?['coaching-update.js']:[]),'app.js'])vm.runInContext(fs.readFileSync(`${root}/${file}`,'utf8'),context,{filename:file});
  return {portal:env.window.SpeakersGymPortal,env,store,elements,calls,timers,events};
}

test('Ashwin interview and melody guidance preserves progress and separates lecture completion from missions',async()=>{
 const saved={completedDays:{3:true},reflections:[{id:'keep',action:'My answer',result:'Clearer'}],evidence:[{id:'own',sourceLecture:2}],coachingFollowUps:{'practice-support-2026-10-15':{'prep-video':true},'coaching-4-2026-11-05':{'interview-video':true}},week1Lecture:{currentStep:4,prep:{point:'My point'}}};
 const app=fixture(saved,null,true);for(let i=0;i<8;i++)await Promise.resolve();
 const state=app.portal.getState();assert.equal(state.week1Lecture.lectureCompletedAt,'2026-10-05');assert.notEqual(state.week1Lecture.missionStatus,'completed');assert.equal(state.week2Lecture.lectureCompletedAt,'2026-10-20');assert.notEqual(state.week2Lecture.missionStatus,'completed');assert.equal(state.week3Lecture.lectureCompletedAt,'2026-10-26');assert.notEqual(state.week3Lecture.missionStatus,'completed');assert.equal(state.week4Lecture.lectureCompletedAt,'2026-11-05');assert.notEqual(state.week4Lecture.missionStatus,'completed');assert.equal(state.week5Lecture.lectureCompletedAt,'2026-11-23');assert.notEqual(state.week5Lecture.missionStatus,'completed');assert.ok(!state.week6Lecture.lectureCompletedAt);assert.equal(state.week1Lecture.prep.point,'My point');assert.equal(state.reflections[0].id,'keep');assert.equal(state.evidence[0].id,'own');assert.equal(state.completedDays[3],true);assert.equal(state.coachingFollowUps['practice-support-2026-10-15']['prep-video'],true);
 const session=app.elements.get('#coachingSession').innerHTML;
 assert.match(session,/Your sixth coaching call/);
 assert.match(session,/30 November 2026 at 12:30 pm/);
 assert.match(session,/Dubai time/);
 assert.match(session,/https:\/\/meet\.google\.com\/oda-koch-ovr/);
 assert.doesNotMatch(session,/16 November|23 November|fifth coaching call/);
 const recap=app.elements.get('#coachingUpdate').innerHTML;
 assert.match(recap,/shorter and easier to follow/);
 assert.match(recap,/data-coaching-mission="melody-interview-video" >/);
 assert.match(recap,/data-coaching-mission="melody-daily-reps" >/);
 app.events.change({target:{closest:()=>({dataset:{coachingMission:'melody-interview-video'},checked:true})}});
 app.portal.resetLecture(1);const stored=JSON.parse(app.store.get('speakers-gym-ashwin-v1'));const reload=fixture(stored,null,true);assert.ok(!reload.portal.getState().week1Lecture.lectureCompletedAt);assert.equal(reload.portal.getState().coachingFollowUps['coaching-4-2026-11-05']['interview-video'],true);assert.equal(reload.portal.getState().coachingFollowUps['coaching-melody-2026-11-23']['melody-interview-video'],true);assert.notEqual(reload.portal.getState().week5Lecture.missionStatus,'completed');
});

