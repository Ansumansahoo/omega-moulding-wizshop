"use strict";(()=>{var Yt=Object.create;var Ne=Object.defineProperty;var Kt=Object.getOwnPropertyDescriptor;var Vt=Object.getOwnPropertyNames;var Xt=Object.getPrototypeOf,Zt=Object.prototype.hasOwnProperty;var Rt=(e,t,o)=>t in e?Ne(e,t,{enumerable:!0,configurable:!0,writable:!0,value:o}):e[t]=o;var eo=(e,t,o)=>()=>{if(o)throw o[0];try{return e&&(t=e(e=0)),t}catch(n){throw o=[n],n}};var Ee=(e,t)=>()=>{try{return t||e((t={exports:{}}).exports,t),t.exports}catch(o){throw t=0,o}};var to=(e,t,o,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let r of Vt(t))!Zt.call(e,r)&&r!==o&&Ne(e,r,{get:()=>t[r],enumerable:!(n=Kt(t,r))||n.enumerable});
return e};var k=(e,t,o)=>(o=e!=null?Yt(Xt(e)):{},to(t||!e||!e.__esModule?Ne(o,"default",{value:e,enumerable:!0}):o,e));var ze=(e,t,o)=>Rt(e,typeof t!="symbol"?t+"":t,o);var i,m=eo(()=>{"use strict";i=window.React});var Ge=Ee((Ho,Be)=>{m();Be.exports=window.ReactDOM});var B=Ee((Bo,We)=>{m();We.exports=window.React});var $=Ee((Wo,Qe)=>{m();Qe.exports=window._});m();var Gt=k(Ge(),1);m();var Q=k(B(),1);m();m();var yt=k($(),1);m();var se="OMEGA-PRICE",Me="OMEGA-SHIP",I=["Chop","Join","Rail"],Je=["Length",...I],P={Length:"LEN",Chop:"CHOP",Join:"JOIN",Rail:"RAIL",Unit:""},D="Other",G="B\
ox",Ye="Full lengths",Ke={Length:["LEN-BY","LEN-FT","LEN-BOX","LEN-INSTR-OTHER"],Chop:["CHOP-W","CHOP-H"],Join:["JOIN-W","JOIN-H"],Rail:["RAIL-L"],Unit:[]},Ve=[
"","-EX","-VN"],Xe={"Omega Order Kind":"","Omega Status Message":"","Omega Rate Tiers":"","Omega Frame Width":"","Omega Min Feet":"","Omega Box Feet":"","Omega \
Chop Rate":"","Omega US List Chop Rate":"","Omega Units Per Box":"","Omega Min Quantity":"","Omega Order Multiple":"","Omega Single Unit":"","Stock - Georgia (U\
S)":"","Stock - New York (US)":"","Stock - Los Angeles (US)":"","Stock - Illinois (US)":"","Stock - San Francisco (US)":""},je=new URLSearchParams(location.search).
get("w"),q=je?Number(je):null,Ze=q!==null,Re=3e3,fe="Could not load. Please close and try again.",et="Close this window to pick another product",tt="Set the tot\
al feet here; quantity will be 1";m();var _e=k(B(),1),$e=(0,_e.createContext)(null),y=()=>{let e=(0,_e.useContext)($e);if(!e)throw new Error("useOmega needs OmegaContext");return e};m();var he=k($(),1);m();var Ce="For this Order Qty, Please Contact your Omega Rep.",U="Price not available. Please contact Omega.",Te=["","1/16","1/8","3/16","1/4","5/16","3/8","7/\
16","1/2","9/16","5/8","11/16","3/4","13/16","7/8","15/16"],W=["Georgia","New York","Los Angeles","Illinois","San Francisco"],O=e=>({ok:!1,reason:e,is_waiting:!1}),
Le={ok:!1,reason:"",is_waiting:!0},ae=e=>Number.isInteger(e)&&e>0,rt=e=>e>0&&e<99999,ot=e=>Math.ceil(e/96),it=(e,t,o)=>Math.floor((e*t*o+1)/2),le=e=>{let t=/^(?:(\d+)(?:\s+|$))?(?:(\d+\/\d+))?$/.
exec((e??"").trim());if(!t||!t[1]&&!t[2])return null;let o=t[2]?Te.indexOf(t[2]):0;return o<0?null:Number(t[1]??0)*16+o},oo=e=>{let t=[];for(let o of e.split("|")){
let n=/^\s*(\d+)\s*:\s*(\d+(?:\.\d{1,2})?)\s*$/.exec(o);if(!n)return[];t.push({from:Number(n[1]),rate_cents:Math.round(Number(n[2])*100)})}return t.sort((o,n)=>o.
from-n.from)},st=e=>{let t=s=>String(e(s)??"").trim(),o=s=>Number(t(s))||0,n=s=>Math.round(o(s)*100),r=t("Omega Order Kind");return r!=="moulding"&&r!=="unit"?null:
{kind:r,status_message:t("Omega Status Message"),tiers:oo(t("Omega Rate Tiers")),width_16:le(t("Omega Frame Width"))??0,min_feet:o("Omega Min Feet"),box_feet:o(
"Omega Box Feet"),chop_rate_cents:n("Omega Chop Rate"),us_list_chop_rate_cents:n("Omega US List Chop Rate"),units_per_box:o("Omega Units Per Box"),min_quantity:o(
"Omega Min Quantity")||1,order_multiple:o("Omega Order Multiple")||1,unit_name:t("Omega Single Unit"),stock:[o("Stock - Georgia (US)"),o("Stock - New York (US)"),
o("Stock - Los Angeles (US)"),o("Stock - Illinois (US)"),o("Stock - San Francisco (US)")]}},at=(e,t)=>{let o=null;for(let n of e.tiers)t>=n.from&&(o=n);return o&&
rt(o.rate_cents)?o:null},nt=e=>e<64?'4" min':e>1920?'120" max':"",io=(e,t)=>{let o=!!t.boxes;if(!o&&!t.feet)return Le;let n=Number(o?t.boxes:t.feet);if(!ae(n))return O(
"Enter a whole number");if(o?n>200:n>5e3)return O(Ce);if(!o&&n<e.min_feet)return O(`${e.min_feet}' min`);if(o&&!ae(e.box_feet))return O("Not sold by the box");let r=o?
n*e.box_feet:n,s=at(e,r);if(!s)return O(U);let a=s.rate_cents*r;return{ok:!0,billed_feet:r,units:0,rate_cents:s.rate_cents,tier_from:s.from,join_fee_cents:0,cart_quantity:1,
unit_price_cents:a,cart_total_cents:a,omega_total_cents:a,stock_needed:r,is_oversize:!1}},no=(e,t)=>{let o=t.mode==="Rail",n=le(o?t.rail_length:t.width),r=o?n:le(
t.height);if(n==null||r==null)return Le;let s=nt(n)||nt(r);if(s)return O(s);let a=Number(t.quantity);if(!ae(a))return O("Enter a whole quantity");if(a>200)return O(
Ce);let l=e.chop_rate_cents;if(!rt(l))return O(U);let f=o?ot(n+2*e.width_16):Math.max(8,ot(2*(n+r)+8*e.width_16)),h=t.mode==="Join"?(e.us_list_chop_rate_cents||
l)*f<5500*2?1e3:1500:0,c=it(l,f,1)+h,d=Math.ceil(f*130/100);return{ok:!0,billed_feet:f/2,units:0,rate_cents:l,tier_from:null,join_fee_cents:h,cart_quantity:a,unit_price_cents:c,
cart_total_cents:c*a,omega_total_cents:it(l,f,a)+h*a,stock_needed:Math.max(9,d*a/2),is_oversize:!o&&n+r>2080}},ro=(e,t)=>{if(!t.quantity)return Le;let o=Number(
t.quantity);if(!ae(o))return O("Enter a whole quantity");if(t.sold_by_box&&!ae(e.units_per_box))return O("Not sold by the box");let n=t.sold_by_box?e.units_per_box:
1,r=o*n;if(t.sold_by_box?o>200:o>5e3)return O(Ce);if(!t.sold_by_box&&o<e.min_quantity)return O(`Minimum ${e.min_quantity}`);if(!t.sold_by_box&&o%e.order_multiple)
return O(`Sold in multiples of ${e.order_multiple}`);let s=at(e,r);if(!s){let l=e.tiers[0]?.from??0;return O(!t.sold_by_box&&l>r?`Priced from ${l} (one box)`:U)}
let a=s.rate_cents*n;return{ok:!0,billed_feet:0,units:r,rate_cents:s.rate_cents,tier_from:s.from,join_fee_cents:0,cart_quantity:o,unit_price_cents:a,cart_total_cents:a*
o,omega_total_cents:a*o,stock_needed:r,is_oversize:!1}},lt=(e,t,o)=>e.status_message?O(e.status_message):o.includes(t.mode)?t.mode==="Unit"?ro(e,t):t.mode==="Le\
ngth"?io(e,t):no(e,t):O("Not sold this way"),mt=(e,t)=>!e.ok||typeof t!="number"||!Number.isFinite(t)?null:(e.unit_price_cents-Math.round(t*100))/100,dt=(e,t,o,n,r)=>{
if(!o.ok)return null;let s=e.stock.map(_=>Math.max(0,_)),a=s[n],l=o.stock_needed;if(a>=l)return null;let f=l-a,h=t.mode==="Chop"||t.mode==="Join"||t.mode==="Rai\
l",c=W[n],d=_=>`${Number(_.toFixed(1)).toLocaleString("en-US")} ${r(_)}`,p=[1,2].filter(_=>_!==n),g=[{key:"back_order",label:`Back-order all ${d(l)} for ${c}`}];
if(a>0&&!h){g.push({key:"split_back_order",label:`Ship ${d(a)} from ${c} now and back-order ${d(f)}`});for(let _ of p)s[_]>=f&&g.push({key:`split_${_}`,label:`S\
hip ${d(a)} from ${c} and ${d(f)} from ${W[_]}`})}for(let _ of p)s[_]>=l&&g.push({key:`all_${_}`,label:`Ship everything from ${W[_]}`});return n!==1&&s[1]>=(h?l:
f)&&g.push({key:"transfer",label:`Transfer from New York to ${c}, up to 2 to 3 weeks`}),g};var so=()=>{let{notice:e,form:t,ship_key:o,choose_ship:n}=y();return!e||q===null?null:i.createElement("div",null,i.createElement("h2",null,"Availability notice"),
i.createElement("p",null,W[q]," has ",i.createElement("b",null,e.home),". This order needs ",i.createElement("b",null,e.needed),(0,he.includes)(I,t.mode)?", inc\
luding cutting waste":"",". For an arrival date, contact Omega."),e.elsewhere.length>0&&i.createElement("p",{className:"omega-dim"},"Elsewhere: ",e.elsewhere.join(
", ")),i.createElement("fieldset",{className:"omega-field omega-radios"},i.createElement("legend",null,"How should we ship it?"),(0,he.map)(e.choices,(r,s)=>i.createElement(
"label",{key:r.key},i.createElement("input",{type:"radio",name:"omega-ship","data-field":s?void 0:"ship",checked:o===r.key,onChange:()=>n(r.key)}),r.label))),i.
createElement("p",{className:"omega-hint"},"Shipping from another warehouse can cost extra, and stock from two warehouses can come from different runs."))},ut=so;m();m();var ct=k($(),1);var ao=()=>{let{instructions:e,form:t,change:o,has_error:n}=y();return e?e.unique_id.endsWith("-INSTR-EX")?i.createElement("div",{className:"omega-field"},i.createElement(
"div",{className:"omega-label"},"Cutting instructions"),i.createElement("p",{className:"omega-fixed"},"Cut exact, no allowance")):i.createElement("div",{className:"\
omega-field"},i.createElement("label",{htmlFor:"omega-instructions"},"Cutting instructions"),i.createElement("select",{id:"omega-instructions",className:"omega-\
input","data-field":"instructions",value:t.instructions,"aria-invalid":n("instructions"),onChange:r=>o({instructions:r.target.value,note:""})},!t.instructions&&
i.createElement("option",{value:""},"Choose"),(0,ct.map)(e.options,r=>i.createElement("option",{key:r.id,value:r.name},r.display_name||r.name)))):null},R=ao;m();var S=k($(),1),C=k(B(),1);var lo='4" to 120"',mo=e=>{let t=le(e);return t===null?"":t<64?'4" min':t>1920?'120" max':""},uo=({field:e,label:t,modifier_end:o})=>{let{form:n,change:r,size_modifier:s,
has_error:a}=y(),l=n[e],[f,h]=(0,C.useState)(l),[c,d]=(0,C.useState)(!1),[p,g]=(0,C.useState)(!1),[_,N]=(0,C.useState)(0),J=(0,C.useRef)(null),ie=s(o),Y=(0,C.useMemo)(
()=>(0,S.keyBy)(ie?.options,"name"),[ie]),T=f.trim().replace(/\s+/g," "),E=/^\d+/.exec(T)?.[0]??"",K=c&&E?(0,S.filter)((0,S.map)(Te,x=>(0,S.compact)([E,x]).join(
" ")),x=>(0,S.has)(Y,[x])&&(0,S.startsWith)(x,T)):[],v=K.length>0,z=l?"":mo(T),ne=z&&(p||T.length>1)?z:p&&T&&!l?"Choose a size from the list":"",V=!!ne||a(e)&&!l;
(0,C.useEffect)(()=>{v&&J.current?.children[_]?.scrollIntoView({block:"nearest"})},[_,v]);let X=x=>{h(x),d(!1),r({[e]:x})},ce=x=>{h(x.replace(/[^\d /]/g,"")),d(
!0),g(!1),N(0),r({[e]:""})},re=()=>{d(!1),g(!0),!l&&(0,S.has)(Y,[T])&&X(T)},Z=x=>{x.key==="Enter"?(x.preventDefault(),v&&X(K[_])):x.key==="Escape"&&v?(x.preventDefault(),
d(!1)):(x.key==="ArrowDown"||x.key==="ArrowUp")&&(x.preventDefault(),v?N((0,S.clamp)(_+(x.key==="ArrowDown"?1:-1),0,K.length-1)):d(!0))},L=`omega-${e}`;return i.
createElement("div",{className:"omega-field"},i.createElement("label",{htmlFor:L},t),i.createElement("div",{className:"omega-combo"},i.createElement("input",{id:L,
className:"omega-input","data-field":e,role:"combobox","aria-autocomplete":"list","aria-expanded":v,"aria-controls":`${L}-list`,"aria-activedescendant":v?`${L}-${_}`:
void 0,"aria-describedby":`${L}-hint`,"aria-invalid":V,autoComplete:"off",inputMode:"text",placeholder:"Inches",value:f,onChange:x=>ce(x.target.value),onBlur:re,
onKeyDown:Z}),i.createElement("ul",{id:`${L}-list`,role:"listbox","aria-label":`${t} sizes`,ref:J,hidden:!v},(0,S.map)(K,(x,pe)=>i.createElement("li",{key:x,id:`${L}\
-${pe}`,role:"option","aria-selected":pe===_,onMouseDown:ge=>ge.preventDefault(),onClick:()=>X(x)},x,'"')))),i.createElement("p",{className:`omega-hint ${V?"is-\
error":""}`,id:`${L}-hint`,"aria-live":"polite"},ne||lo))},me=uo;var co=()=>{let{form:e,result:t,thumbnail:o,change:n}=y(),r=P[e.mode];return i.createElement(i.Fragment,null,i.createElement("div",{className:"omega-pair"},i.createElement(
me,{field:"width",label:"Width",modifier_end:`${r}-W`}),i.createElement(me,{field:"height",label:"Height",modifier_end:`${r}-H`})),i.createElement(R,null),o&&i.
createElement("div",{className:"omega-field"},i.createElement("label",{className:"omega-tick"},i.createElement("input",{type:"checkbox",checked:e.has_thumbnail,
"aria-describedby":"omega-thumb-hint",onChange:s=>n({has_thumbnail:s.target.checked})}),"Thumbnail (extra charge)"),i.createElement("p",{className:"omega-hint",
id:"omega-thumb-hint"},"Omega confirms the charge. It is not in the price shown.")),t.ok&&t.is_oversize&&i.createElement("p",{className:"omega-note",role:"statu\
s"},"This frame is over 130 united inches. An oversize shipping fee applies."))},pt=co;m();var gt=e=>e.replace(/[^\d.]/g,"").slice(0,6),po=()=>{let{catalog:e,form:t,change:o,has_error:n}=y(),{min_feet:r=0,box_feet:s=0}=e.part??{};return i.createElement(
i.Fragment,null,i.createElement("div",{className:"omega-pair"},i.createElement("div",{className:"omega-field"},i.createElement("label",{htmlFor:"omega-feet"},"F\
eet"),i.createElement("input",{id:"omega-feet",className:"omega-input","data-field":"feet",inputMode:"numeric",autoComplete:"off","aria-describedby":"omega-feet\
-hint",value:t.feet,disabled:!!t.boxes,"aria-invalid":n("feet"),onChange:a=>o({feet:gt(a.target.value)})}),i.createElement("p",{className:"omega-hint",id:"omega\
-feet-hint"},"Total feet, minimum ",r)),i.createElement("div",{className:"omega-field"},i.createElement("label",{htmlFor:"omega-boxes"},"Boxes"),i.createElement(
"input",{id:"omega-boxes",className:"omega-input","data-field":"boxes",inputMode:"numeric",autoComplete:"off","aria-describedby":"omega-boxes-hint",value:t.boxes,
disabled:!!t.feet||!s,"aria-invalid":n("boxes"),onChange:a=>o({boxes:gt(a.target.value)})}),i.createElement("p",{className:"omega-hint",id:"omega-boxes-hint"},s?
`About ${s} ft in a box`:"Not sold by the box"))),i.createElement(R,null),t.instructions===D&&i.createElement("div",{className:"omega-field"},i.createElement("l\
abel",{htmlFor:"omega-note"},"Your instructions"),i.createElement("input",{id:"omega-note",className:"omega-input","data-field":"note",maxLength:100,value:t.note,
"aria-invalid":n("note"),onChange:a=>o({note:a.target.value})})),t.instructions===Ye&&i.createElement("p",{className:"omega-note"},"Uncut lengths do not ship by\
 FedEx or UPS."))},ft=po;m();var be=k($(),1);var go=()=>{let{catalog:e,form:t,choose_mode:o,has_error:n}=y();return i.createElement("div",{className:"omega-field",role:"group","aria-labelledby":"omega-mode",
"data-field":"mode",tabIndex:-1},i.createElement("div",{className:`omega-label ${n("mode")?"is-error":""}`,id:"omega-mode"},"How would you like to order?"),i.createElement(
"div",{className:"omega-chips"},(0,be.map)(e.modes,r=>i.createElement("button",{key:r,type:"button","aria-pressed":t.mode===r,disabled:(0,be.includes)(e.disabled_modes,
r),onClick:()=>o(r)},r))))},_t=go;m();var fo=()=>i.createElement(i.Fragment,null,i.createElement(me,{field:"rail_length",label:"Rail length",modifier_end:"RAIL-L"}),i.createElement(R,null)),ht=fo;m();var bt=k($(),1);var _o=()=>{let{catalog:e,form:t,unit_word:o,unit_label:n,choose_unit:r}=y();return e.root?i.createElement("div",{className:"omega-field",role:"group","aria-lab\
elledby":"omega-unit"},i.createElement("div",{className:"omega-label",id:"omega-unit"},"Order by"),i.createElement("div",{className:"omega-chips"},(0,bt.map)(e.
units,s=>i.createElement("button",{key:s,type:"button","aria-pressed":t.unit===s,onClick:()=>r(s)},n(s))))):i.createElement("p",{className:"omega-field"},"Sold \
by the ",o,". There is no option to choose for this part.")},xt=_o;var ho=()=>{let{catalog:e,form:t,notice:o,is_closing:n,restore_notices:r,length_edit_notice:s}=y();return e.block_message?i.createElement("p",{className:"omega-\
note is-stop",role:"alert"},e.block_message):o?i.createElement(ut,null):i.createElement("div",null,n&&i.createElement("p",{className:"omega-note",role:"status"},
et),(0,yt.map)(r,a=>i.createElement("p",{key:a,className:"omega-note is-stop",role:"status"},a)),s&&i.createElement("p",{className:"omega-note",role:"status"},s),
t.mode==="Unit"?i.createElement(xt,null):i.createElement(_t,null),t.mode==="Length"&&i.createElement(ft,null),(t.mode==="Chop"||t.mode==="Join")&&i.createElement(
pt,{key:t.mode}),t.mode==="Rail"&&i.createElement(ht,null))},xe=ho;m();m();var u=k($(),1);var F=e=>`$${(e/100).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})}`,ye=(e,t)=>e==="ft"||t===1?e:e==="each"?"units":e==="box"?"boxes":
`${e}s`,qe=e=>(0,u.isArray)(e)?e:[],vt=e=>(0,u.isPlainObject)(e)?e:{},kt=e=>({products:{name:String(e.products.name??""),sku_id:String(e.products.sku_id??""),media:qe(
e.products.media),custom_attributes:vt(e.products.custom_attributes),pricing:vt(e.products.pricing)},modifiers:(0,u.filter)(qe(e.modifiers),t=>!!t?.id&&!!t.unique_id),
applied_modifiers:(0,u.compact)(qe(e.applied_modifiers)),cart_item_id:e.cart_item_id?String(e.cart_item_id):void 0,quantity:Math.max(1,Math.floor(Number(e.quantity))||
1),is_web:!!e.is_web}),bo=e=>t=>{let o=e[Xe[t]]??e[t]??(0,u.find)(e,n=>(0,u.get)(n,"name")===t);return(0,u.isPlainObject)(o)?(0,u.get)(o,"value"):o},te=(e,t)=>t&&
t!=="Unit"&&e.root?(0,u.first)((0,u.compact)((0,u.map)(Ve,o=>e.by_id(`${e.root.unique_id}-${P[t]}-INSTR${o}`)))):void 0,wt=({products:e,modifiers:t})=>{let o=c=>(0,u.find)(
t,{unique_id:c}),n=(0,u.find)(t,c=>!c.parent_modifier_id&&!(0,u.includes)([se,Me],c.unique_id)),r=st(bo(e.custom_attributes)),s=(0,u.map)(n?.options,"name"),a=r?.
kind==="moulding",l=a?(0,u.filter)(Je,c=>(0,u.includes)(s,c)):["Unit"],f=(0,u.filter)(l,c=>{if(!a)return!1;let d=(0,u.filter)((0,u.map)(Ke[c],p=>`${n.unique_id}\
-${p}`),p=>!o(p));return te({root:n,by_id:o},c)||d.push(`${n.unique_id}-${P[c]}-INSTR`),d.length&&console.error(`Omega ${e.sku_id}: ${c} is off, modifiers not s\
ent: ${d.join(", ")}`),d.length>0}),h=r?.status_message??"";return h||((!(r&&(r.tiers.length>0||r.chop_rate_cents>0))||!o(se)||!Number.isFinite(e.pricing.price)||
!l.length)&&(h=U),h&&console.error(`Omega ${e.sku_id}: blocked. Needs Omega attributes, a rate, ${se}, an order type and pricing.price.`)),{part:r,root:n,by_id:o,
modes:l,disabled_modes:f,units:a?[]:s,block_message:h}},xo=e=>((0,u.find)(e?.options,"is_default")??(0,u.first)(e?.options))?.name??"",ee=(e,t,o=e.units[0]??"")=>({
mode:t,unit:o,feet:"",boxes:"",width:"",height:"",rail_length:"",note:"",has_thumbnail:!1,instructions:xo(te(e,t)),quantity:String(t==="Unit"&&!(o===G&&e.root)?
e.part?.min_quantity??1:1)}),Pe=e=>ee(e,e.modes.length===1&&!e.disabled_modes.length?e.modes[0]:""),Ue=(e,t)=>t.mode==="Unit"&&!!e.root&&t.unit===G,Ot=(e,t)=>{let{
part:o,modes:n,disabled_modes:r,block_message:s}=e;return!o||s?{ok:!1,reason:s||U,is_waiting:!1}:t.mode?(t.mode==="Length"?!o.min_feet:(0,u.includes)(I,t.mode)&&
!o.width_16)||(0,u.includes)(r,t.mode)?{ok:!1,reason:U,is_waiting:!1}:lt(o,Fe(e,t),n):{ok:!1,reason:"",is_waiting:!0}},Fe=(e,t)=>({mode:t.mode,feet:t.feet,boxes:t.
boxes,width:t.width,height:t.height,rail_length:t.rail_length,sold_by_box:Ue(e,t),quantity:t.quantity}),St=(e,t)=>{let{mode:o}=e;return o?o==="Length"&&!e.feet&&
!e.boxes?{field:"feet",message:"Enter feet or boxes"}:(o==="Chop"||o==="Join")&&!e.width?{field:"width",message:"Choose a width"}:(o==="Chop"||o==="Join")&&!e.height?
{field:"height",message:"Choose a height"}:o==="Rail"&&!e.rail_length?{field:"rail_length",message:"Choose a length"}:o!=="Unit"&&!e.instructions?{field:"instru\
ctions",message:"Choose the cutting instructions"}:e.instructions===D&&!e.note.trim()?{field:"note",message:"Type your instructions"}:t.ok?null:{field:o==="Leng\
th"?e.boxes?"boxes":"feet":"quantity",message:t.reason||"Enter a quantity"}:{field:"mode",message:"Choose how you would like to order"}},yo=(e,t,o)=>{if(!t.ok)return"";
let n=F(t.rate_cents);return e.mode==="Unit"?`${t.units/t.cart_quantity} x ${n}`:`${e.mode==="Length"&&e.boxes?`${Number(e.boxes)} x ${o.box_feet} ft = `:""}${t.
billed_feet} ft x ${n}${t.join_fee_cents?` + ${F(t.join_fee_cents)} join fee`:""}`},Ae=(e,t,o,n)=>({modifier_id:e.id,name:e.name,quantity:1,price:n??0,suffix:o?.
suffix??"",custom_attributes:{},meta:{value:"",unique_id:e.unique_id,type:e.type??"",display_type:e.display_type??"",pricing_logic:n===void 0?e.pricing_logic??{
type:"NA",percentage:null}:{type:"SUM",percentage:null},parent_modifier_id:e.parent_modifier_id??null,parent_modifier_values:e.parent_modifier_values??[]},modifier_values:[
{id:o?.id??"",value:t,quantity:1,price:n??0,suffix:o?.suffix??""}]}),vo=e=>{let{mode:t}=e;if(t==="Length"){let o=e.boxes?["LEN-BOX",String(Number(e.boxes))]:["L\
EN-FT",String(Number(e.feet))];return[["LEN-BY",e.boxes?G:"Feet"],o]}return t==="Rail"?[["RAIL-L",e.rail_length]]:t==="Chop"||t==="Join"?[[`${P[t]}-W`,e.width],
[`${P[t]}-H`,e.height]]:[]},Nt=(e,t,o,n,r="")=>{let{root:s,by_id:a,part:l}=e,f=mt(o,n),h=a(se);if(f===null||!h||!l)return null;let c=[],d=!0,p=(g,_)=>{let N=(0,u.find)(
g?.options,{name:_});!g||g.options?.length&&!N?d=!1:c.push(Ae(g,_,N))};if(s){p(s,t.mode==="Unit"?t.unit:t.mode);for(let[g,_]of vo(t))p(a(`${s.unique_id}-${g}`),
_);if(t.mode!=="Unit"&&p(te(e,t.mode),t.instructions),t.instructions===D&&p(a(`${s.unique_id}-LEN-INSTR-OTHER`),t.note.trim()),t.has_thumbnail){let g=a(`${s.unique_id}\
-CHOP-THUMB`);p(g,(0,u.first)(g?.options)?.name??"")}}if(r){let g=a(Me);g?c.push(Ae(g,r,void 0,0)):d=!1}return c.push(Ae(h,yo(t,o,l),void 0,f)),d?c:null},Et=(e,t,o)=>{
let{root:n,by_id:r}=e,s=[],a=g=>{let _=g&&(0,u.find)(t,N=>(N.modifier_id??N.id)===g.id);return _&&(0,u.first)(_.modifier_values??_.values)},l=g=>String(a(g)?.value??
""),f=g=>{let _=a(g);if(!g||!_)return"";let N=(0,u.find)(g.options,J=>!!_.id&&J.id===_.id)??(0,u.find)(g.options,{name:String(_.value)});return N||s.push(`${g.name}\
: the saved choice "${_.value}" is no longer available. Please choose again.`),N?.name??""},h=f(n);if(e.part?.kind!=="moulding")return{form:{...ee(e,"Unit",h||void 0),
quantity:String(o)},notices:s};let c=(0,u.some)(e.modes,g=>g===h)?h:"",d=ee(e,c);if(!c)return{form:d,notices:s};let p=g=>r(`${n.unique_id}-${g}`);return d.instructions=
f(te(e,c)),c==="Length"?(d.boxes=f(p("LEN-BY"))===G?l(p("LEN-BOX")):"",d.feet=d.boxes?"":l(p("LEN-FT")),d.note=l(p("LEN-INSTR-OTHER")),{form:d,notices:s}):(d.quantity=
String(o),c==="Rail"?d.rail_length=f(p("RAIL-L")):(d.width=f(p(`${P[c]}-W`)),d.height=f(p(`${P[c]}-H`))),d.has_thumbnail=c==="Chop"&&!!a(p("CHOP-THUMB")),{form:d,
notices:s})},Mt=(e,t,o,n)=>{let r=(Number(e)||0)/o,s=t>0?Math.floor(r)+1:Math.ceil(r)-1;return String(Math.max(n,s*o))},$t=({part:e,modes:t},o)=>{if(!e)return[];
let n=l=>l.toLocaleString("en-US"),r=Math.ceil(e.box_feet*.9),s=(0,u.map)(e.tiers,(l,f)=>{let h=Math.max(l.from,f?0:e.kind==="moulding"?e.min_feet:e.min_quantity),
c=e.tiers[f+1];if(c&&c.from<=h)return null;let d=`From ${n(h)}`;if(e.kind==="moulding"){let p=f&&e.box_feet&&l.from>=r-1?l.from/.9/e.box_feet:0;d=p?`From ${n(h)}\
 ft, ${p<1.2?"box":`${Math.round(l.from/e.box_feet+.1)} box`} rate`:`By the foot, from ${n(h)} ft`}else if(e.units_per_box>1&&l.from>=e.units_per_box&&l.from%e.
units_per_box===0){let p=l.from/e.units_per_box;d+=` (${p} ${ye("box",p)})`}return{label:d,rate_cents:l.rate_cents,is_active:o.ok&&o.tier_from===l.from}}),a=(0,u.filter)(
t,l=>(0,u.includes)(I,l));return a.length&&e.chop_rate_cents>0&&s.push({label:a.length>1?`${(0,u.map)(a,(l,f)=>f?l.toLowerCase():l).join(", ")}`:String((0,u.last)(
a)),rate_cents:e.chop_rate_cents,is_active:o.ok&&o.tier_from===null}),(0,u.compact)(s)};m();var ko=()=>{let{form:e,minimum:t,change:o,step_by:n,has_error:r}=y(),s=e.mode==="Unit"?"Quantity":e.mode==="Rail"?"Pieces":"Frames";return i.createElement("div",
{className:"omega-quantity"},i.createElement("label",{htmlFor:"omega-quantity"},s),i.createElement("div",null,i.createElement("button",{type:"button","aria-labe\
l":"Fewer",disabled:Number(e.quantity)<=t,onClick:()=>n(-1)},"−"),i.createElement("input",{id:"omega-quantity","data-field":"quantity",inputMode:"numeric",autoComplete:"\
off",value:e.quantity,"aria-invalid":r("quantity"),onChange:a=>o({quantity:a.target.value.replace(/[^\d.]/g,"").slice(0,6)})}),i.createElement("button",{type:"b\
utton","aria-label":"More",onClick:()=>n(1)},"+")))},Ct=ko;var wo=()=>{let{form:e,result:t,catalog:o,is_box:n}=y(),{part:r}=o;if(!r)return"";if(!t.ok)return e.mode?t.is_waiting?e.mode==="Length"?"Enter feet or boxes":e.
mode==="Unit"?"Enter a quantity":`${F(r.chop_rate_cents)} per ft. Choose ${e.mode==="Rail"?"a length":"both sizes"} for the total`:"":"Choose how you would like\
 to order";let s=F(t.rate_cents);if(e.mode==="Unit")return`${n?`${t.cart_quantity} × ${r.units_per_box} = `:""}${t.units} × ${s}`;let a=t.billed_feet.toLocaleString(
"en-US");if(e.mode==="Length")return`${e.boxes?`${Number(e.boxes)} × ${r.box_feet} ft = `:""}${a} ft × ${s}`;let l=t.join_fee_cents?`. Total includes a ${F(t.
join_fee_cents)} per frame join fee`:"";return`${a} ft × ${s}${t.cart_quantity>1?` × ${t.cart_quantity}`:""}${l}`},Oo=()=>{let{form:e,result:t,problem:o,notice:n,
ship_key:r,is_sent:s,is_edit:a,catalog:l,add_to_cart:f,continue_notice:h,close_notice:c}=y(),d=wo();if(l.block_message)return i.createElement("footer",{className:"\
omega-footer"},i.createElement("div",{className:"omega-total"},"No price"),i.createElement("button",{type:"button",className:"omega-button is-solid",disabled:!0},
"Add to cart"));let p=o?.message||(!t.ok&&!t.is_waiting?t.reason:"");return i.createElement("footer",{className:"omega-footer"},i.createElement("div",{className:"\
omega-sum","aria-live":"polite"},i.createElement("div",{className:"omega-total"},t.ok?F(t.cart_total_cents):t.is_waiting?"Total":"No price"),p?i.createElement("\
div",{className:"omega-working is-error",role:"alert"},p):i.createElement("div",{className:"omega-working"},d)),!n&&e.mode&&e.mode!=="Length"&&i.createElement(Ct,
null),n&&i.createElement("button",{type:"button",className:"omega-button",onClick:c},"Back"),n?i.createElement("button",{type:"button",className:"omega-button i\
s-solid",disabled:!r||s,onClick:h},"Continue"):i.createElement("button",{type:"button",className:"omega-button is-solid",disabled:s,onClick:f},a?"Update cart":"\
Add to cart"))},ve=Oo;m();var H=k($(),1),qt=k(B(),1);m();var Tt=k($(),1);var So=()=>{let{rates:e,unit_word:t}=y();return e.length?i.createElement("table",null,i.createElement("thead",null,i.createElement("tr",null,i.createElement("th",
{colSpan:2},"Rate per ",t))),i.createElement("tbody",null,(0,Tt.map)(e,o=>i.createElement("tr",{key:o.label,className:o.is_active?"is-active":"","aria-current":o.
is_active||void 0},i.createElement("td",null,o.label),i.createElement("td",{className:"omega-right"},F(o.rate_cents)))))):null},Lt=So;var No=()=>{let{products:e,form:t,catalog:o,is_mobile_view:n,unit_label:r}=y(),[s,a]=(0,qt.useState)(!1),l=(0,H.first)(e.media),f=(0,H.isString)(l)?l:l?.url,h=p=>p&&
`${p}"`,c=t.mode==="Unit"?[["Order by",o.root?r(t.unit):""],["Quantity",t.quantity]]:[["Order as",t.mode],["Feet",t.feet],["Boxes",t.boxes],["Width",h(t.width)],
["Height",h(t.height)],["Length",h(t.rail_length)],["Instructions",t.instructions===D?t.note||D:t.instructions],["Thumbnail",t.has_thumbnail?"Yes":""],["Quantit\
y",t.mode&&t.mode!=="Length"?t.quantity:""]],d=(0,H.filter)(c,p=>!!p[1]);return i.createElement("div",{className:"omega-side"},i.createElement("div",{className:"\
omega-photo"},f&&!s?i.createElement("img",{src:f,alt:"",onError:()=>a(!0)}):i.createElement("span",null,"No photo supplied")),i.createElement("div",null,i.createElement(
"p",{className:"omega-name"},e.name),i.createElement("p",{className:"omega-hint"},"Part ",e.sku_id),i.createElement(Lt,null)),!n&&i.createElement("div",null,i.createElement(
"h3",null,"Customizations applied"),i.createElement("table",null,i.createElement("tbody",null,(0,H.map)(d,([p,g])=>i.createElement("tr",{key:p},i.createElement(
"td",{className:"omega-dim"},p),i.createElement("td",null,g))),!d.length&&i.createElement("tr",null,i.createElement("td",{className:"omega-dim"},"Nothing chosen\
 yet"))))))},ke=No;var Eo=()=>i.createElement(i.Fragment,null,i.createElement("div",{className:"omega-body"},i.createElement(ke,null),i.createElement(xe,null)),i.createElement(ve,
null)),At=Eo;m();var Mo=()=>i.createElement(i.Fragment,null,i.createElement("div",{className:"omega-body"},i.createElement(ke,null),i.createElement(xe,null)),i.createElement(ve,
null)),Pt=Mo;m();var de=k($(),1),w=k(B(),1);m();var we=class{static post_message_to_parent(t,o){let n=JSON.stringify({type:t,payload:o}),r=window.ReactNativeWebView;r?r.postMessage(n):window.parent.postMessage(
n,"*")}};var Ut="another_product",Ft=e=>requestAnimationFrame(()=>{let t=document.querySelector(`[data-field="${e}"]`);t?.focus({preventScroll:!0}),t?.scrollIntoView({block:"\
center"})}),It=(e,t)=>{let o=(0,w.useMemo)(()=>kt(e),[e]),n=(0,w.useMemo)(()=>wt(o),[o]),r=!!o.cart_item_id,[s]=(0,w.useState)(()=>r?Et(n,o.applied_modifiers,o.
quantity):{form:Pe(n),notices:[]}),[a,l]=(0,w.useState)(s.form),[f,h]=(0,w.useState)(null),[c,d]=(0,w.useState)(null),[p,g]=(0,w.useState)(""),[_,N]=(0,w.useState)(
!1),[J,ie]=(0,w.useState)(!1),Y=(0,w.useRef)(!1),T=(0,w.useRef)(void 0);(0,w.useEffect)(()=>()=>clearTimeout(T.current),[]);let E=(0,w.useMemo)(()=>Ot(n,a),[n,a]),
K=(0,w.useMemo)(()=>$t(n,E),[n,E]),{part:v,root:z,by_id:ne}=n,V=Ue(n,a),X=a.mode==="Unit"&&!V?v?.order_multiple??1:1,ce=a.mode==="Unit"&&!V?Math.max(v?.min_quantity??
1,X):1,re=v?.kind==="unit"?(v.unit_name||"unit").toLowerCase():"ft",Z=b=>{h(null),ie(!1),l(A=>({...A,...b}))},L=b=>b!==a.mode&&Z(ee(n,b)),x=b=>b!==a.unit&&Z(ee(
n,"Unit",b)),pe=b=>{h(b),Ft(b.field)},ge=(b="")=>{if(Y.current||!E.ok)return;let A=Nt(n,a,E,o.products.pricing.price,b);if(!A){console.error(`Omega ${o.products.
sku_id}: not sent, a modifier or option is missing`),d(null),h({field:"mode",message:U});return}Y.current=!0,N(!0),T.current=setTimeout(()=>{Y.current=!1,N(!1)},
Re),we.post_message_to_parent("ADD_TO_CART",{cart_item_id:o.cart_item_id,selected_modifiers:A,quantity:E.cart_quantity,configured_price:E.unit_price_cents/100,sku_id:o.
products.sku_id})},Wt=()=>{let b=St(a,E);if(b)return pe(b);if(!v||!E.ok)return;let A=Ze&&q!==null?dt(v,Fe(n,a),E,q,M=>ye(re,M)):null;if(!A||q===null)return ge();
let Oe=M=>`${Number(M.toFixed(1)).toLocaleString("en-US")} ${ye(re,M)}`,Se=E.stock_needed,jt=I.includes(a.mode)?Se:v.kind==="moulding"?8:1,Jt=(0,de.filter)((0,de.map)(
W,(M,He)=>({name:M,i:He,stock:v.stock[He]})),M=>M.i!==q&&M.stock>=jt);g(""),d({home:Oe(Math.max(0,v.stock[q])),needed:`${Oe(Se)}`,elsewhere:(0,de.map)(Jt,M=>`${M.
name} ${Oe(Math.min(M.stock,Se))}`),choices:[...A,{key:Ut,label:"Choose another product"}]}),Ft("ship")},Qt=()=>{let b=c?.choices.find(A=>A.key===p);if(b){if(b.
key!==Ut)return ge(b.label);d(null),l(Pe(n)),ie(!0)}};return{...o,catalog:n,form:a,result:E,rates:K,problem:f,notice:c,ship_key:p,is_edit:r,is_sent:_,is_closing:J,
is_mobile_view:t,is_box:V,minimum:ce,unit_word:re,restore_notices:s.notices,length_edit_notice:r&&a.mode==="Length"&&o.quantity>1?tt:"",instructions:te(n,a.mode),
thumbnail:a.mode==="Chop"&&z?ne(`${z.unique_id}-CHOP-THUMB`):void 0,size_modifier:b=>z?ne(`${z.unique_id}-${b}`):void 0,has_error:b=>f?.field===b,unit_label:b=>b===
G&&v?`Box of ${v.units_per_box}`:b,change:Z,choose_mode:L,choose_unit:x,add_to_cart:Wt,continue_notice:Qt,choose_ship:g,close_notice:()=>d(null),step_by:b=>Z({quantity:Mt(
a.quantity,b,X,ce)})}};var Ie=class extends Q.Component{constructor(){super(...arguments);ze(this,"state",{has_error:!1})}static getDerivedStateFromError(){return{has_error:!0}}render(){
return this.state.has_error?i.createElement("p",{className:"omega-note is-stop",role:"alert"},fe):this.props.children}},Dt="(min-width: 750px)",$o=460,Co=()=>{let[
e,t]=(0,Q.useState)({is_desktop:window.matchMedia(Dt).matches,height:0});return(0,Q.useEffect)(()=>{let o=window.visualViewport,n=()=>t({is_desktop:window.matchMedia(
Dt).matches,height:Math.round(o?.height??window.innerHeight)});return n(),window.addEventListener("resize",n),o?.addEventListener("resize",n),()=>{window.removeEventListener(
"resize",n),o?.removeEventListener("resize",n)}},[]),e},To=({initial_data:e})=>{let{is_desktop:t,height:o}=Co(),n=!(e.is_web&&t),r=n&&o>0&&o<$o,s=It(e,n);return(0,Q.useEffect)(
()=>{r&&document.activeElement?.scrollIntoView({block:"center"})},[r,o]),i.createElement($e.Provider,{value:s},i.createElement("div",{className:`omega ${n?"is-m\
obile":"is-web"} ${r?"is-short":""}`,style:o?{height:o}:void 0},n?i.createElement(At,null):i.createElement(Pt,null)))},Lo=({initial_data:e})=>i.createElement(Ie,
null,i.createElement(To,{initial_data:e})),Ht=Lo;m();var j=k($(),1),oe=k(B(),1),qo=1e4,zt=e=>{let t=e;if(typeof e=="string")try{t=JSON.parse(e)}catch{return null}if(!(0,j.isPlainObject)(t))return null;let{products:o,
modifiers:n}=t;return(0,j.isPlainObject)(o)&&!(0,j.isEmpty)(o)&&(0,j.isArray)(n)?t:null},ue=null,De=new Set,Ao=e=>{ue||e.source!==window.parent||(ue=zt(e.data),
ue&&De.forEach(t=>t()))};typeof window<"u"&&(ue=zt(window.INITIAL_DATA),window.addEventListener("message",Ao));var Po=e=>(De.add(e),()=>{De.delete(e)}),Bt=()=>{
let e=(0,oe.useSyncExternalStore)(Po,()=>ue),[t,o]=(0,oe.useState)(!1);return(0,oe.useEffect)(()=>{let n=setTimeout(()=>o(!0),qo);return()=>clearTimeout(n)},[]),
{data:e,has_timed_out:t}};var Uo=()=>{let{data:e,has_timed_out:t}=Bt();return e?i.createElement(Ht,{initial_data:e}):i.createElement("p",{role:"status"},t?fe:"Loading...")};(0,Gt.createRoot)(
document.getElementById("root")).render(i.createElement(Uo,null));})();
