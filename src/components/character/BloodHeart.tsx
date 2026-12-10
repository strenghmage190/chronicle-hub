// Engraved myocardium and great vessels at the origin of the discipline branches.
export function BloodHeart() {
  return <svg viewBox="0 0 150 176" aria-hidden="true" fill="none">
    <g stroke="#b58177" strokeWidth="1.6" strokeLinejoin="round">
      <path fill="#421e29" d="M41 75Q30 43 29 25l12-4 12 38 10-9 4-24 12 1-2 31Q61 63 55 84Z"/>
      <path fill="#582630" d="M66 64C56 35 62 18 73 19l-1-12 8-2 4 14 7-1 2-13 8 2-2 15 6 4 9-9 6 6-11 13q7 22-5 38l-15-8q9-19-4-29-14-3-7 21Z"/>
      <path fill="#51232c" d="M64 55C48 45 35 56 32 73 19 94 35 121 52 141c12 15 28 25 42 25 9-9 21-35 24-59 5-30-9-50-28-52-10-6-18-3-26 0Z"/>
      <path fill="#66323a" d="M48 70c4-18 17-29 36-35l8 10c-18 10-20 16-24 30l-14 10Z"/>
      <path fill="#392029" d="M76 68c9-13 16-14 27-11l9 10-18 1-11 10Z"/>
    </g>
    <g stroke="#d19883" strokeLinecap="round">
      <path strokeWidth="2" d="M41 83q16 5 26-6c13-10 25-5 36-13M70 77c-5 17 6 29 7 41s12 23 16 40"/>
      <path d="M72 93l15-12 11-2m-23 27 17-12 11-1m-26 21-12-7-11-14m29 35 10-10 6-16m-14 34-14-10-6-10M52 85l-6 15 4 15m9-31-4 12 6 9"/>
    </g>
    <g stroke="#c78478" strokeWidth=".8" opacity=".7">
      {Array.from({length:8},(_,i)=><path key={i} d={`M${32+i*2} ${84+i*3}q2 20 18 37M${112-i*1.5} ${81+i*4}q5 22-9 42`}/>)}
      <path d="m32 30 10-3m-8 10 10-3m-8 12 10-4m22-11 8 2m-9 4 8 2m1-13 7-2m13 3 6 3"/>
    </g>
  </svg>;
}
