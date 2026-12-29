import type { CSSProperties, HTMLAttributes } from "react";

type Props = HTMLAttributes<HTMLElement> & { as?: "div" | "li"; delay?: number; y?: number };

// Fades a block up as it scrolls into view. The movement is CSS (globals.css) and
// RevealScript below only marks which blocks are on screen.
export function Reveal({ as: Tag = "div", delay = 0, y = 24, style, ...props }: Props) {
  return (
    <Tag
      data-reveal=""
      suppressHydrationWarning
      style={{ "--reveal-delay": `${Math.min(delay, 0.2)}s`, "--reveal-y": `${y}px`, ...style } as CSSProperties}
      {...props}
    />
  );
}

// Runs straight from the HTML, so text never waits for the rest of the JavaScript.
// It starts a little early so fast scrolling on a phone never shows empty space.
const script = `(function(){var d=document,q="[data-reveal]:not([data-shown])",show=function(e){e.setAttribute("data-shown","")};
if(!("IntersectionObserver" in window)){d.querySelectorAll(q).forEach(show);return}
var io=new IntersectionObserver(function(l){l.forEach(function(x){if(x.isIntersecting||x.boundingClientRect.top<0){io.unobserve(x.target);show(x.target)}})},{rootMargin:"0px 0px 160px 0px"});
var scan=function(n){if(n.nodeType!==1)return;if(n.matches(q))io.observe(n);n.querySelectorAll(q).forEach(function(e){io.observe(e)})};
scan(d.body);new MutationObserver(function(m){m.forEach(function(r){r.addedNodes.forEach(scan)})}).observe(d.body,{childList:true,subtree:true})})()`;

export function RevealScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
