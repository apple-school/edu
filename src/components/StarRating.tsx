export default function StarRating({rating}:{rating:number}){
 const r=Math.min(5,Math.max(0,rating));
 return <span className="star-rating" role="img" aria-label={`Rated ${r} Out Of 5`} style={{color:"#e69a00",letterSpacing:2,whiteSpace:"nowrap"}}>
  {[1,2,3,4,5].map(i=><span key={i} aria-hidden="true" style={{opacity:r>=i?1:r>=i-0.5?0.55:0.25}}>{r>=i-0.5?"★":"☆"}</span>)}
  <span aria-hidden="true" style={{color:"inherit",fontSize:"0.85em",marginLeft:6}}>{r.toFixed(1)}</span>
 </span>;
}
