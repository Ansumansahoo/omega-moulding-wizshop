"use strict";(()=>{var{createElement:h,Fragment}=window.React;var{createRoot}=window.ReactDOM;var{useEffect,useState,useSyncExternalStore,Component,createContext,useContext,useMemo,useRef}=window.React;var{isArray,isEmpty,isPlainObject,compact,filter,find,first,get,includes,last,map,some,take,toLower,isString,clamp,has,keyBy,startsWith}=window._;var PRICE_ID="OMEGA-PRICE",SHIP_ID="OMEGA-SHIP",CUT_MODES=["Chop","Join","Rail"],ALL_MODES=["Length",...CUT_MODES],MODE_KEY={Length:"LEN",Chop:"CHOP",Join:"JOIN",
Rail:"RAIL",Unit:""},OTHER="Other",BOX="Box",FULL_LENGTHS="Full lengths",REQUIRED_PARTS={Length:["LEN-BY","LEN-FT","LEN-BOX","LEN-INSTR-OTHER"],Chop:["CHOP-W","\
CHOP-H"],Join:["JOIN-W","JOIN-H"],Rail:["RAIL-L"],Unit:[]},INSTRUCTION_ENDINGS=["","-EX","-VN"],ATTRIBUTE_IDS={"Omega Order Kind":"","Omega Status Message":"","\
Omega Rate Tiers":"","Omega Frame Width":"","Omega Min Feet":"","Omega Box Feet":"","Omega Chop Rate":"","Omega US List Chop Rate":"","Omega Units Per Box":"","\
Omega Min Quantity":"","Omega Order Multiple":"","Omega Single Unit":"","Stock - Georgia (US)":"","Stock - New York (US)":"","Stock - Los Angeles (US)":"","Stoc\
k - Illinois (US)":"","Stock - San Francisco (US)":""},base=new URLSearchParams(location.search).get("w"),BASE_WAREHOUSE=base?Number(base):null,STOCK_NOTICE_ENABLED=BASE_WAREHOUSE!==
null,RESEND_DELAY_MS=3e3,LOAD_ERROR_MESSAGE="Could not load. Please close and try again.",CLOSE_MESSAGE="Close this window to pick another product",LENGTH_EDIT_MESSAGE="\
Set the total feet here; quantity will be 1";var OmegaContext=createContext(null),useOmega=()=>{let value=useContext(OmegaContext);if(!value)throw new Error("useOmega needs OmegaContext");return value};var REP_MESSAGE="For this Order Qty, Please Contact your Omega Rep.",NO_PRICE_MESSAGE="Price not available. Please contact Omega.",FRACTIONS=["","1/16","1/8","3\
/16","1/4","5/16","3/8","7/16","1/2","9/16","5/8","11/16","3/4","13/16","7/8","15/16"],WAREHOUSES=["Georgia","New York","Los Angeles","Illinois","San Francisco"],
stop=reason=>({ok:!1,reason,is_waiting:!1}),waiting={ok:!1,reason:"",is_waiting:!0},is_whole=n=>Number.isInteger(n)&&n>0,is_real_rate=c=>c>0&&c<99999,half_feet_up=len_16=>Math.
ceil(len_16/96),extend=(rate,half_feet,qty)=>Math.floor((rate*half_feet*qty+1)/2),parse_size_16=text=>{let m=/^(?:(\d+)(?:\s+|$))?(?:(\d+\/\d+))?$/.exec((text??
"").trim());if(!m||!m[1]&&!m[2])return null;let top=m[2]?FRACTIONS.indexOf(m[2]):0;return top<0?null:Number(m[1]??0)*16+top},parse_tiers=text=>{let out=[];for(let chunk of text.
split("|")){let m=/^\s*(\d+)\s*:\s*(\d+(?:\.\d{1,2})?)\s*$/.exec(chunk);if(!m)return[];out.push({from:Number(m[1]),rate_cents:Math.round(Number(m[2])*100)})}return out.
sort((a,b)=>a.from-b.from)},part_from_attributes=read=>{let text=name=>String(read(name)??"").trim(),num=name=>Number(text(name))||0,cents=name=>Math.round(num(
name)*100),kind=text("Omega Order Kind");return kind!=="moulding"&&kind!=="unit"?null:{kind,status_message:text("Omega Status Message"),tiers:parse_tiers(text("\
Omega Rate Tiers")),width_16:parse_size_16(text("Omega Frame Width"))??0,min_feet:num("Omega Min Feet"),box_feet:num("Omega Box Feet"),chop_rate_cents:cents("Om\
ega Chop Rate"),us_list_chop_rate_cents:cents("Omega US List Chop Rate"),units_per_box:num("Omega Units Per Box"),min_quantity:num("Omega Min Quantity")||1,order_multiple:num(
"Omega Order Multiple")||1,unit_name:text("Omega Single Unit"),stock:[num("Stock - Georgia (US)"),num("Stock - New York (US)"),num("Stock - Los Angeles (US)"),num(
"Stock - Illinois (US)"),num("Stock - San Francisco (US)")]}},tier_at=(part,amount)=>{let hit=null;for(let t of part.tiers)amount>=t.from&&(hit=t);return hit&&is_real_rate(
hit.rate_cents)?hit:null},size_problem=v=>v<64?'4" min':v>1920?'120" max':"",quote_length=(part,order)=>{let by_box=!!order.boxes;if(!by_box&&!order.feet)return waiting;
let n=Number(by_box?order.boxes:order.feet);if(!is_whole(n))return stop("Enter a whole number");if(by_box?n>200:n>5e3)return stop(REP_MESSAGE);if(!by_box&&n<part.
min_feet)return stop(`${part.min_feet}' min`);if(by_box&&!is_whole(part.box_feet))return stop("Not sold by the box");let feet=by_box?n*part.box_feet:n,tier=tier_at(
part,feet);if(!tier)return stop(NO_PRICE_MESSAGE);let total=tier.rate_cents*feet;return{ok:!0,billed_feet:feet,units:0,rate_cents:tier.rate_cents,tier_from:tier.
from,join_fee_cents:0,cart_quantity:1,unit_price_cents:total,cart_total_cents:total,omega_total_cents:total,stock_needed:feet,is_oversize:!1}},quote_cut=(part,order)=>{
let is_rail=order.mode==="Rail",a=parse_size_16(is_rail?order.rail_length:order.width),b=is_rail?a:parse_size_16(order.height);if(a==null||b==null)return waiting;
let problem=size_problem(a)||size_problem(b);if(problem)return stop(problem);let qty=Number(order.quantity);if(!is_whole(qty))return stop("Enter a whole quantit\
y");if(qty>200)return stop(REP_MESSAGE);let rate=part.chop_rate_cents;if(!is_real_rate(rate))return stop(NO_PRICE_MESSAGE);let half=is_rail?half_feet_up(a+2*part.
width_16):Math.max(8,half_feet_up(2*(a+b)+8*part.width_16)),fee=order.mode==="Join"?(part.us_list_chop_rate_cents||rate)*half<5500*2?1e3:1500:0,unit=extend(rate,
half,1)+fee,stock_half=Math.ceil(half*130/100);return{ok:!0,billed_feet:half/2,units:0,rate_cents:rate,tier_from:null,join_fee_cents:fee,cart_quantity:qty,unit_price_cents:unit,
cart_total_cents:unit*qty,omega_total_cents:extend(rate,half,qty)+fee*qty,stock_needed:Math.max(9,stock_half*qty/2),is_oversize:!is_rail&&a+b>2080}},quote_unit=(part,order)=>{
if(!order.quantity)return waiting;let qty=Number(order.quantity);if(!is_whole(qty))return stop("Enter a whole quantity");if(order.sold_by_box&&!is_whole(part.units_per_box))
return stop("Not sold by the box");let per=order.sold_by_box?part.units_per_box:1,units=qty*per;if(order.sold_by_box?qty>200:qty>5e3)return stop(REP_MESSAGE);if(!order.
sold_by_box&&qty<part.min_quantity)return stop(`Minimum ${part.min_quantity}`);if(!order.sold_by_box&&qty%part.order_multiple)return stop(`Sold in multiples of ${part.
order_multiple}`);let tier=tier_at(part,units);if(!tier){let first2=part.tiers[0]?.from??0;return stop(!order.sold_by_box&&first2>units?`Priced from ${first2} (\
one box)`:NO_PRICE_MESSAGE)}let unit=tier.rate_cents*per;return{ok:!0,billed_feet:0,units,rate_cents:tier.rate_cents,tier_from:tier.from,join_fee_cents:0,cart_quantity:qty,
unit_price_cents:unit,cart_total_cents:unit*qty,omega_total_cents:unit*qty,stock_needed:units,is_oversize:!1}},quote=(part,order,modes)=>part.status_message?stop(
part.status_message):modes.includes(order.mode)?order.mode==="Unit"?quote_unit(part,order):order.mode==="Length"?quote_length(part,order):quote_cut(part,order):
stop("Not sold this way"),price_adjustment=(q,parent_price)=>!q.ok||typeof parent_price!="number"||!Number.isFinite(parent_price)?null:(q.unit_price_cents-Math.
round(parent_price*100))/100,ship_choices=(part,order,q,base2,unit_label)=>{if(!q.ok)return null;let stock=part.stock.map(n=>Math.max(0,n)),home=stock[base2],needed=q.
stock_needed;if(home>=needed)return null;let rest=needed-home,is_cut=order.mode==="Chop"||order.mode==="Join"||order.mode==="Rail",base_name=WAREHOUSES[base2],show=n=>`${Number(
n.toFixed(1)).toLocaleString("en-US")} ${unit_label(n)}`,others=[1,2].filter(i=>i!==base2),out=[{key:"back_order",label:`Back-order all ${show(needed)} for ${base_name}`}];
if(home>0&&!is_cut){out.push({key:"split_back_order",label:`Ship ${show(home)} from ${base_name} now and back-order ${show(rest)}`});for(let i of others)stock[i]>=
rest&&out.push({key:`split_${i}`,label:`Ship ${show(home)} from ${base_name} and ${show(rest)} from ${WAREHOUSES[i]}`})}for(let i of others)stock[i]>=needed&&out.
push({key:`all_${i}`,label:`Ship everything from ${WAREHOUSES[i]}`});return base2!==1&&stock[1]>=(is_cut?needed:rest)&&out.push({key:"transfer",label:`Transfer \
from New York to ${base_name}, up to 2 to 3 weeks`}),out};var AvailabilityNotice=()=>{let{notice,form,ship_key,choose_ship}=useOmega();return!notice||BASE_WAREHOUSE===null?null:h("div",null,h("h2",null,"Availability no\
tice"),h("p",null,WAREHOUSES[BASE_WAREHOUSE]," has ",h("b",null,notice.home),". This order needs ",h("b",null,notice.needed),includes(CUT_MODES,form.mode)?", in\
cluding cutting waste":"",". For an arrival date, contact Omega."),notice.elsewhere.length>0&&h("p",{className:"omega-dim"},"Elsewhere: ",notice.elsewhere.join(
", ")),h("fieldset",{className:"omega-field omega-radios"},h("legend",null,"How should we ship it?"),map(notice.choices,(choice,i)=>h("label",{key:choice.key},h(
"input",{type:"radio",name:"omega-ship","data-field":i?void 0:"ship",checked:ship_key===choice.key,onChange:()=>choose_ship(choice.key)}),choice.label))),h("p",
{className:"omega-hint"},"Shipping from another warehouse can cost extra, and stock from two warehouses can come from different runs."))},AvailabilityNotice_default=AvailabilityNotice;var InstructionPicker=()=>{let{instructions,form,change,has_error}=useOmega();return instructions?instructions.unique_id.endsWith("-INSTR-EX")?h("div",{className:"\
omega-field"},h("div",{className:"omega-label"},"Cutting instructions"),h("p",{className:"omega-fixed"},"Cut exact, no allowance")):h("div",{className:"omega-fi\
eld"},h("label",{htmlFor:"omega-instructions"},"Cutting instructions"),h("select",{id:"omega-instructions",className:"omega-input","data-field":"instructions",value:form.
instructions,"aria-invalid":has_error("instructions"),onChange:e=>change({instructions:e.target.value,note:""})},!form.instructions&&h("option",{value:""},"Choo\
se"),map(instructions.options,option=>h("option",{key:option.id,value:option.name},option.display_name||option.name)))):null},InstructionPicker_default=InstructionPicker;var NoteField=()=>{let{form,has_extras,change}=useOmega();return has_extras?h("div",{className:"omega-field"},h("label",{htmlFor:"omega-extra-note"},"Additional\
 instructions"),h("textarea",{id:"omega-extra-note",className:"omega-input",rows:2,maxLength:200,value:form.extra_note,onChange:e=>change({extra_note:e.target.value})})):
null},NoteField_default=NoteField;var money=cents=>`$${(cents/100).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})}`,plural=(word,n)=>word==="ft"||n===1?word:word==="ea\
ch"?"units":word==="box"?"boxes":`${word}s`,list=value=>isArray(value)?value:[],record=value=>isPlainObject(value)?value:{},normalize=raw=>({products:{name:String(
raw.products.name??""),sku_id:String(raw.products.sku_id??""),media:list(raw.products.media),custom_attributes:record(raw.products.custom_attributes),pricing:record(
raw.products.pricing)},modifiers:filter(list(raw.modifiers),m=>!!m?.id&&!!m.unique_id),applied_modifiers:compact(list(raw.applied_modifiers)),cart_item_id:raw.cart_item_id?
String(raw.cart_item_id):void 0,quantity:Math.max(1,Math.floor(Number(raw.quantity))||1),is_web:!!raw.is_web,outer_frames:list(record(raw.extras).outer_frames),
has_extras:isPlainObject(raw.extras),saved_extras:record(record(raw.extras).saved)}),attribute_reader=attributes=>name=>{let entry2=attributes[ATTRIBUTE_IDS[name]]??
attributes[name]??find(attributes,value=>get(value,"name")===name);return isPlainObject(entry2)?get(entry2,"value"):entry2},instruction_modifier=(catalog,mode)=>mode&&
mode!=="Unit"&&catalog.root?first(compact(map(INSTRUCTION_ENDINGS,end=>catalog.by_id(`${catalog.root.unique_id}-${MODE_KEY[mode]}-INSTR${end}`)))):void 0,read_catalog=({
products,modifiers})=>{let by_id=unique_id=>find(modifiers,{unique_id}),root=find(modifiers,m=>!m.parent_modifier_id&&!includes([PRICE_ID,SHIP_ID],m.unique_id)),
part=part_from_attributes(attribute_reader(products.custom_attributes)),names=map(root?.options,"name"),is_moulding=part?.kind==="moulding",modes=is_moulding?filter(
ALL_MODES,mode=>includes(names,mode)):["Unit"],disabled_modes=filter(modes,mode=>{if(!is_moulding)return!1;let missing=filter(map(REQUIRED_PARTS[mode],end=>`${root.
unique_id}-${end}`),id=>!by_id(id));return instruction_modifier({root,by_id},mode)||missing.push(`${root.unique_id}-${MODE_KEY[mode]}-INSTR`),missing.length&&console.
error(`Omega ${products.sku_id}: ${mode} is off, modifiers not sent: ${missing.join(", ")}`),missing.length>0}),block_message=part?.status_message??"";return block_message||
((!(part&&(part.tiers.length>0||part.chop_rate_cents>0))||!by_id(PRICE_ID)||!Number.isFinite(products.pricing.price)||!modes.length)&&(block_message=NO_PRICE_MESSAGE),
block_message&&console.error(`Omega ${products.sku_id}: blocked. Needs Omega attributes, a rate, ${PRICE_ID}, an order type and pricing.price.`)),{part,root,by_id,
modes,disabled_modes,units:is_moulding?[]:names,block_message}},default_instruction=modifier=>(find(modifier?.options,"is_default")??first(modifier?.options))?.
name??"",fresh_form=(catalog,mode,unit=catalog.units[0]??"")=>({mode,unit,feet:"",boxes:"",width:"",height:"",rail_length:"",note:"",has_thumbnail:!1,has_outer:!1,
outer_sku:"",is_stacked:!1,extra_note:"",instructions:default_instruction(instruction_modifier(catalog,mode)),quantity:String(mode==="Unit"&&!(unit===BOX&&catalog.
root)?catalog.part?.min_quantity??1:1)}),starting_form=catalog=>fresh_form(catalog,catalog.modes.length===1&&!catalog.disabled_modes.length?catalog.modes[0]:""),
is_sold_by_box=(catalog,form)=>form.mode==="Unit"&&!!catalog.root&&form.unit===BOX,quote_form=(catalog,form)=>{let{part,modes,disabled_modes,block_message}=catalog;
return!part||block_message?{ok:!1,reason:block_message||NO_PRICE_MESSAGE,is_waiting:!1}:form.mode?(form.mode==="Length"?!part.min_feet:includes(CUT_MODES,form.mode)&&
!part.width_16)||includes(disabled_modes,form.mode)?{ok:!1,reason:NO_PRICE_MESSAGE,is_waiting:!1}:quote(part,order_of(catalog,form),modes):{ok:!1,reason:"",is_waiting:!0}},
order_of=(catalog,form)=>({mode:form.mode,feet:form.feet,boxes:form.boxes,width:form.width,height:form.height,rail_length:form.rail_length,sold_by_box:is_sold_by_box(
catalog,form),quantity:form.quantity}),size_text=size_16=>compact([Math.floor(size_16/16)||"",FRACTIONS[size_16%16]]).join(" "),quote_outer=(catalog,form,outer)=>{
let width=parse_size_16(form.width),height=parse_size_16(form.height);if(!catalog.part||!outer||width===null||height===null)return null;let grow=2*catalog.part.
width_16,size={width:size_text(width+grow),height:size_text(height+grow)},values={"Omega Order Kind":"moulding","Omega Frame Width":outer.frame_width,"Omega Cho\
p Rate":outer.chop_rate,"Omega US List Chop Rate":outer.chop_rate},part=part_from_attributes(name=>values[name]);return part?.width_16?{...size,result:quote(part,
{mode:"Join",...size,quantity:form.quantity},["Join"])}:null},find_problem=(form,result,outer)=>{let{mode}=form;return mode?mode==="Length"&&!form.feet&&!form.boxes?
{field:"feet",message:"Enter feet or boxes"}:(mode==="Chop"||mode==="Join")&&!form.width?{field:"width",message:"Choose a width"}:(mode==="Chop"||mode==="Join")&&
!form.height?{field:"height",message:"Choose a height"}:mode==="Rail"&&!form.rail_length?{field:"rail_length",message:"Choose a length"}:mode!=="Unit"&&!form.instructions?
{field:"instructions",message:"Choose the cutting instructions"}:form.instructions===OTHER&&!form.note.trim()?{field:"note",message:"Type your instructions"}:result.
ok?form.has_outer?!form.outer_sku||!outer?{field:"outer",message:"Choose the outer frame"}:outer.result.ok?null:{field:"outer",message:`Outer frame: ${outer.result.
reason}`}:null:{field:mode==="Length"?form.boxes?"boxes":"feet":"quantity",message:result.reason||"Enter a quantity"}:{field:"mode",message:"Choose how you woul\
d like to order"}},price_text=(form,result,part)=>{if(!result.ok)return"";let rate=money(result.rate_cents);return form.mode==="Unit"?`${result.units/result.cart_quantity}\
 x ${rate}`:`${form.mode==="Length"&&form.boxes?`${Number(form.boxes)} x ${part.box_feet} ft = `:""}${result.billed_feet} ft x ${rate}${result.join_fee_cents?` \
+ ${money(result.join_fee_cents)} join fee`:""}`},entry=(modifier,value,option,sum_price)=>({modifier_id:modifier.id,name:modifier.name,quantity:1,price:sum_price??
0,suffix:option?.suffix??"",custom_attributes:{},meta:{value:"",unique_id:modifier.unique_id,type:modifier.type??"",display_type:modifier.display_type??"",pricing_logic:sum_price===
void 0?modifier.pricing_logic??{type:"NA",percentage:null}:{type:"SUM",percentage:null},parent_modifier_id:modifier.parent_modifier_id??null,parent_modifier_values:modifier.
parent_modifier_values??[]},modifier_values:[{id:option?.id??"",value,quantity:1,price:sum_price??0,suffix:option?.suffix??""}]}),child_values=form=>{let{mode}=form;
if(mode==="Length"){let amount=form.boxes?["LEN-BOX",String(Number(form.boxes))]:["LEN-FT",String(Number(form.feet))];return[["LEN-BY",form.boxes?BOX:"Feet"],amount]}
return mode==="Rail"?[["RAIL-L",form.rail_length]]:mode==="Chop"||mode==="Join"?[[`${MODE_KEY[mode]}-W`,form.width],[`${MODE_KEY[mode]}-H`,form.height]]:[]},build_modifiers=(catalog,form,result,parent_price,ship_label="")=>{
let{root,by_id,part}=catalog,adjustment=price_adjustment(result,parent_price),price_modifier=by_id(PRICE_ID);if(adjustment===null||!price_modifier||!part)return null;
let out=[],is_complete=!0,add=(modifier,value)=>{let option=find(modifier?.options,{name:value});!modifier||modifier.options?.length&&!option?is_complete=!1:out.
push(entry(modifier,value,option))};if(root){add(root,form.mode==="Unit"?form.unit:form.mode);for(let[end,value]of child_values(form))add(by_id(`${root.unique_id}\
-${end}`),value);if(form.mode!=="Unit"&&add(instruction_modifier(catalog,form.mode),form.instructions),form.instructions===OTHER&&add(by_id(`${root.unique_id}-L\
EN-INSTR-OTHER`),form.note.trim()),form.has_thumbnail){let thumbnail=by_id(`${root.unique_id}-CHOP-THUMB`);add(thumbnail,first(thumbnail?.options)?.name??"")}}if(ship_label){
let ship_modifier=by_id(SHIP_ID);ship_modifier?out.push(entry(ship_modifier,ship_label,void 0,0)):is_complete=!1}return out.push(entry(price_modifier,price_text(
form,result,part),void 0,adjustment)),is_complete?out:null},restore_form=(catalog,applied,quantity)=>{let{root,by_id}=catalog,notices=[],saved=modifier=>{let hit=modifier&&
find(applied,a=>(a.modifier_id??a.id)===modifier.id);return hit&&first(hit.modifier_values??hit.values)},saved_text=modifier=>String(saved(modifier)?.value??""),
saved_option=modifier=>{let value=saved(modifier);if(!modifier||!value)return"";let option=find(modifier.options,o=>!!value.id&&o.id===value.id)??find(modifier.
options,{name:String(value.value)});return option||notices.push(`${modifier.name}: the saved choice "${value.value}" is no longer available. Please choose again\
.`),option?.name??""},choice=saved_option(root);if(catalog.part?.kind!=="moulding")return{form:{...fresh_form(catalog,"Unit",choice||void 0),quantity:String(quantity)},
notices};let mode=some(catalog.modes,m=>m===choice)?choice:"",form=fresh_form(catalog,mode);if(!mode)return{form,notices};let child=end=>by_id(`${root.unique_id}\
-${end}`);return form.instructions=saved_option(instruction_modifier(catalog,mode)),mode==="Length"?(form.boxes=saved_option(child("LEN-BY"))===BOX?saved_text(child(
"LEN-BOX")):"",form.feet=form.boxes?"":saved_text(child("LEN-FT")),form.note=saved_text(child("LEN-INSTR-OTHER")),{form,notices}):(form.quantity=String(quantity),
mode==="Rail"?form.rail_length=saved_option(child("RAIL-L")):(form.width=saved_option(child(`${MODE_KEY[mode]}-W`)),form.height=saved_option(child(`${MODE_KEY[mode]}\
-H`))),form.has_thumbnail=mode==="Chop"&&!!saved(child("CHOP-THUMB")),{form,notices})},step_quantity=(current2,direction,step,minimum)=>{let steps=(Number(current2)||
0)/step,next=direction>0?Math.floor(steps)+1:Math.ceil(steps)-1;return String(Math.max(minimum,next*step))},rate_rows=({part,modes},result)=>{if(!part)return[];
let n=value=>value.toLocaleString("en-US"),box_from=Math.ceil(part.box_feet*.9),rows=map(part.tiers,(tier,i)=>{let from=Math.max(tier.from,i?0:part.kind==="moul\
ding"?part.min_feet:part.min_quantity),next=part.tiers[i+1];if(next&&next.from<=from)return null;let label=`From ${n(from)}`;if(part.kind==="moulding"){let boxes=i&&
part.box_feet&&tier.from>=box_from-1?tier.from/.9/part.box_feet:0;label=boxes?`From ${n(from)} ft, ${boxes<1.2?"box":`${Math.round(tier.from/part.box_feet+.1)} \
box`} rate`:`By the foot, from ${n(from)} ft`}else if(part.units_per_box>1&&tier.from>=part.units_per_box&&tier.from%part.units_per_box===0){let boxes=tier.from/
part.units_per_box;label+=` (${boxes} ${plural("box",boxes)})`}return{label,rate_cents:tier.rate_cents,is_active:result.ok&&result.tier_from===tier.from}}),cuts=filter(
modes,mode=>includes(CUT_MODES,mode));return cuts.length&&part.chop_rate_cents>0&&rows.push({label:cuts.length>1?`${map(cuts,(c,i)=>i?c.toLowerCase():c).join(",\
 ")}`:String(last(cuts)),rate_cents:part.chop_rate_cents,is_active:result.ok&&result.tier_from===null}),compact(rows)};var SHOWN=8,OuterFrame=()=>{let{form,outer,outer_part,outer_frames,change,has_error}=useOmega(),[text,set_text]=useState(""),query=toLower(text.trim()),matches=query?
take(filter(outer_frames,part=>includes(toLower(`${part.sku} ${part.name}`),query)),SHOWN):[],result=outer?.result.ok?outer.result:null;return h("div",{className:"\
omega-field omega-outer"},h("label",{className:"omega-tick"},h("input",{type:"checkbox",checked:form.has_outer,onChange:e=>change({has_outer:e.target.checked,outer_sku:"",
is_stacked:!1})}),"Add outer frame"),form.has_outer&&!outer_part&&h(Fragment,null,h("label",{htmlFor:"omega-outer"},"Outer frame part"),h("input",{id:"omega-out\
er",className:"omega-input","data-field":"outer",autoComplete:"off",placeholder:"Part number or name",value:text,"aria-invalid":has_error("outer"),onChange:e=>set_text(
e.target.value)}),h("div",{className:"omega-results",role:"group","aria-label":"Matching parts"},map(matches,part=>h("button",{key:part.sku,type:"button",onClick:()=>{
set_text(""),change({outer_sku:part.sku})}},part.image&&h("img",{src:part.image,alt:""}),h("span",null,part.sku," - ",part.name)))),query&&!matches.length&&h("p",
{className:"omega-hint"},'No joinable moulding matches "',text,'"')),outer_part&&h(Fragment,null,h("div",{className:"omega-picked"},outer_part.image&&h("img",{src:outer_part.
image,alt:""}),h("div",null,h("div",null,outer_part.sku," - ",outer_part.name),h("div",{className:"omega-hint"},outer?`${outer.width}" × ${outer.height}", ${money(
Math.round(outer_part.chop_rate*100))} per ft`:"Choose both sizes for the price")),h("b",null,result?money(result.cart_total_cents):""),h("button",{type:"button",
"aria-label":"Remove outer frame",onClick:()=>change({outer_sku:"",is_stacked:!1})},"×")),h("label",{className:"omega-tick"},h("input",{type:"checkbox",checked:form.
is_stacked,onChange:e=>change({is_stacked:e.target.checked})}),"Join both frames together (Extra $10.00 charge)"),form.is_stacked&&h("p",{className:"omega-hint"},
"This $10.00 is not in the total shown, the same as in Omega's cart.")))},OuterFrame_default=OuterFrame;var RANGE_TEXT='4" to 120"',range_problem=text=>{let size=parse_size_16(text);return size===null?"":size<64?'4" min':size>1920?'120" max':""},SizePicker=({field,
label,modifier_end})=>{let{form,change,size_modifier,has_error}=useOmega(),value=form[field],[text,set_text]=useState(value),[is_open,set_is_open]=useState(!1),
[is_left,set_is_left]=useState(!1),[active,set_active]=useState(0),list_ref=useRef(null),modifier=size_modifier(modifier_end),options=useMemo(()=>keyBy(modifier?.
options,"name"),[modifier]),typed=text.trim().replace(/\s+/g," "),whole=/^\d+/.exec(typed)?.[0]??"",matches=is_open&&whole?filter(map(FRACTIONS,f=>compact([whole,
f]).join(" ")),size=>has(options,[size])&&startsWith(size,typed)):[],is_listed=matches.length>0,out_of_range=value?"":range_problem(typed),message=out_of_range&&
(is_left||typed.length>1)?out_of_range:is_left&&typed&&!value?"Choose a size from the list":"",is_wrong=!!message||has_error(field)&&!value;useEffect(()=>{is_listed&&
list_ref.current?.children[active]?.scrollIntoView({block:"nearest"})},[active,is_listed]);let pick=size=>{set_text(size),set_is_open(!1),change({[field]:size})},
on_change=next=>{set_text(next.replace(/[^\d /]/g,"")),set_is_open(!0),set_is_left(!1),set_active(0),change({[field]:""})},on_blur=()=>{set_is_open(!1),set_is_left(
!0),!value&&has(options,[typed])&&pick(typed)},on_key=event=>{event.key==="Enter"?(event.preventDefault(),is_listed&&pick(matches[active])):event.key==="Escape"&&
is_listed?(event.preventDefault(),set_is_open(!1)):(event.key==="ArrowDown"||event.key==="ArrowUp")&&(event.preventDefault(),is_listed?set_active(clamp(active+(event.
key==="ArrowDown"?1:-1),0,matches.length-1)):set_is_open(!0))},id=`omega-${field}`;return h("div",{className:"omega-field"},h("label",{htmlFor:id},label),h("div",
{className:"omega-combo"},h("input",{id,className:"omega-input","data-field":field,role:"combobox","aria-autocomplete":"list","aria-expanded":is_listed,"aria-co\
ntrols":`${id}-list`,"aria-activedescendant":is_listed?`${id}-${active}`:void 0,"aria-describedby":`${id}-hint`,"aria-invalid":is_wrong,autoComplete:"off",inputMode:"\
text",placeholder:"Inches",value:text,onChange:e=>on_change(e.target.value),onBlur:on_blur,onKeyDown:on_key}),h("ul",{id:`${id}-list`,role:"listbox","aria-label":`${label}\
 sizes`,ref:list_ref,hidden:!is_listed},map(matches,(size,i)=>h("li",{key:size,id:`${id}-${i}`,role:"option","aria-selected":i===active,onMouseDown:e=>e.preventDefault(),
onClick:()=>pick(size)},size,'"')))),h("p",{className:`omega-hint ${is_wrong?"is-error":""}`,id:`${id}-hint`,"aria-live":"polite"},message||RANGE_TEXT))},SizePicker_default=SizePicker;var FrameFields=()=>{let{form,result,thumbnail,outer_frames,change}=useOmega(),key=MODE_KEY[form.mode];return h(Fragment,null,h("div",{className:"omega-pair"},h(
SizePicker_default,{field:"width",label:"Width",modifier_end:`${key}-W`}),h(SizePicker_default,{field:"height",label:"Height",modifier_end:`${key}-H`})),h(InstructionPicker_default,
null),thumbnail&&h("div",{className:"omega-field"},h("label",{className:"omega-tick"},h("input",{type:"checkbox",checked:form.has_thumbnail,"aria-describedby":"\
omega-thumb-hint",onChange:e=>change({has_thumbnail:e.target.checked})}),"Thumbnail (extra charge)"),h("p",{className:"omega-hint",id:"omega-thumb-hint"},"Omega\
 confirms the charge. It is not in the price shown.")),result.ok&&result.is_oversize&&h("p",{className:"omega-note",role:"status"},"This frame is over 130 unite\
d inches. An oversize shipping fee applies."),form.mode==="Join"&&outer_frames.length>0&&h(OuterFrame_default,null),h(NoteField_default,null))},FrameFields_default=FrameFields;var digits=text=>text.replace(/[^\d.]/g,"").slice(0,6),LengthFields=()=>{let{catalog,form,change,has_error}=useOmega(),{min_feet=0,box_feet=0}=catalog.part??{};
return h(Fragment,null,h("div",{className:"omega-pair"},h("div",{className:"omega-field"},h("label",{htmlFor:"omega-feet"},"Feet"),h("input",{id:"omega-feet",className:"\
omega-input","data-field":"feet",inputMode:"numeric",autoComplete:"off","aria-describedby":"omega-feet-hint",value:form.feet,disabled:!!form.boxes,"aria-invalid":has_error(
"feet"),onChange:e=>change({feet:digits(e.target.value)})}),h("p",{className:"omega-hint",id:"omega-feet-hint"},"Total feet, minimum ",min_feet)),h("div",{className:"\
omega-field"},h("label",{htmlFor:"omega-boxes"},"Boxes"),h("input",{id:"omega-boxes",className:"omega-input","data-field":"boxes",inputMode:"numeric",autoComplete:"\
off","aria-describedby":"omega-boxes-hint",value:form.boxes,disabled:!!form.feet||!box_feet,"aria-invalid":has_error("boxes"),onChange:e=>change({boxes:digits(e.
target.value)})}),h("p",{className:"omega-hint",id:"omega-boxes-hint"},box_feet?`About ${box_feet} ft in a box`:"Not sold by the box"))),h(InstructionPicker_default,
null),form.instructions===OTHER&&h("div",{className:"omega-field"},h("label",{htmlFor:"omega-note"},"Your instructions"),h("input",{id:"omega-note",className:"o\
mega-input","data-field":"note",maxLength:100,value:form.note,"aria-invalid":has_error("note"),onChange:e=>change({note:e.target.value})})),form.instructions===
FULL_LENGTHS&&h("p",{className:"omega-note"},"Uncut lengths do not ship by FedEx or UPS."))},LengthFields_default=LengthFields;var OrderTypePicker=()=>{let{catalog,form,choose_mode,has_error}=useOmega();return h("div",{className:"omega-field",role:"group","aria-labelledby":"omega-mode",
"data-field":"mode",tabIndex:-1},h("div",{className:`omega-label ${has_error("mode")?"is-error":""}`,id:"omega-mode"},"How would you like to order?"),h("div",{className:"\
omega-chips"},map(catalog.modes,mode=>h("button",{key:mode,type:"button","aria-pressed":form.mode===mode,disabled:includes(catalog.disabled_modes,mode),onClick:()=>choose_mode(
mode)},mode))))},OrderTypePicker_default=OrderTypePicker;var RailFields=()=>h(Fragment,null,h(SizePicker_default,{field:"rail_length",label:"Rail length",modifier_end:"RAIL-L"}),h(InstructionPicker_default,null),h(NoteField_default,
null)),RailFields_default=RailFields;var UnitFields=()=>{let{catalog,form,unit_word,unit_label,choose_unit}=useOmega();return catalog.root?h("div",{className:"omega-field",role:"group","aria-labell\
edby":"omega-unit"},h("div",{className:"omega-label",id:"omega-unit"},"Order by"),h("div",{className:"omega-chips"},map(catalog.units,unit=>h("button",{key:unit,
type:"button","aria-pressed":form.unit===unit,onClick:()=>choose_unit(unit)},unit_label(unit))))):h("p",{className:"omega-field"},"Sold by the ",unit_word,". Th\
ere is no option to choose for this part.")},UnitFields_default=UnitFields;var OrderFields=()=>{let{catalog,form,notice,is_closing,restore_notices,length_edit_notice}=useOmega();return catalog.block_message?h("p",{className:"omega-note\
 is-stop",role:"alert"},catalog.block_message):notice?h(AvailabilityNotice_default,null):h("div",null,is_closing&&h("p",{className:"omega-note",role:"status"},CLOSE_MESSAGE),
map(restore_notices,text=>h("p",{key:text,className:"omega-note is-stop",role:"status"},text)),length_edit_notice&&h("p",{className:"omega-note",role:"status"},
length_edit_notice),form.mode==="Unit"?h(UnitFields_default,null):h(OrderTypePicker_default,null),form.mode==="Length"&&h(LengthFields_default,null),(form.mode===
"Chop"||form.mode==="Join")&&h(FrameFields_default,{key:form.mode}),form.mode==="Rail"&&h(RailFields_default,null))},OrderFields_default=OrderFields;var QuantityStepper=()=>{let{form,minimum,change,step_by,has_error}=useOmega(),label=form.mode==="Unit"?"Quantity":form.mode==="Rail"?"Pieces":"Frames";return h(
"div",{className:"omega-quantity"},h("label",{htmlFor:"omega-quantity"},label),h("div",null,h("button",{type:"button","aria-label":"Fewer",disabled:Number(form.
quantity)<=minimum,onClick:()=>step_by(-1)},"−"),h("input",{id:"omega-quantity","data-field":"quantity",inputMode:"numeric",autoComplete:"off",value:form.quantity,
"aria-invalid":has_error("quantity"),onChange:e=>change({quantity:e.target.value.replace(/[^\d.]/g,"").slice(0,6)})}),h("button",{type:"button","aria-label":"Mo\
re",onClick:()=>step_by(1)},"+")))},QuantityStepper_default=QuantityStepper;var useWorking=()=>{let{form,result,catalog,is_box}=useOmega(),{part}=catalog;if(!part)return"";if(!result.ok)return form.mode?result.is_waiting?form.mode==="Le\
ngth"?"Enter feet or boxes":form.mode==="Unit"?"Enter a quantity":`${money(part.chop_rate_cents)} per ft. Choose ${form.mode==="Rail"?"a length":"both sizes"} f\
or the total`:"":"Choose how you would like to order";let rate=money(result.rate_cents);if(form.mode==="Unit")return`${is_box?`${result.cart_quantity} × ${part.
units_per_box} = `:""}${result.units} × ${rate}`;let feet=result.billed_feet.toLocaleString("en-US");if(form.mode==="Length")return`${form.boxes?`${Number(form.
boxes)} × ${part.box_feet} ft = `:""}${feet} ft × ${rate}`;let fee=result.join_fee_cents?`. Total includes a ${money(result.join_fee_cents)} per frame join fe\
e`:"";return`${feet} ft × ${rate}${result.cart_quantity>1?` × ${result.cart_quantity}`:""}${fee}`},PriceFooter=()=>{let{form,result,outer,problem,notice,ship_key,
is_sent,is_edit,catalog,add_to_cart,continue_notice,close_notice}=useOmega(),working=useWorking();if(catalog.block_message)return h("footer",{className:"omega-f\
ooter"},h("div",{className:"omega-total"},"No price"),h("button",{type:"button",className:"omega-button is-solid",disabled:!0},"Add to cart"));let outer_result=outer?.
result.ok?outer.result:null,error=problem?.message||(!result.ok&&!result.is_waiting?result.reason:"");return h("footer",{className:"omega-footer"},h("div",{className:"\
omega-sum","aria-live":"polite"},h("div",{className:"omega-total"},result.ok?money(result.cart_total_cents+(outer_result?.cart_total_cents??0)):result.is_waiting?
"Total":"No price"),error?h("div",{className:"omega-working is-error",role:"alert"},error):h("div",{className:"omega-working"},working),!error&&result.ok&&outer_result&&
h("div",{className:"omega-working"},"Outer frame: ",outer_result.billed_feet," ft × ",money(outer_result.rate_cents),outer_result.cart_quantity>1?` × ${outer_result.
cart_quantity}`:""," + ",money(outer_result.join_fee_cents)," join fee")),!notice&&form.mode&&form.mode!=="Length"&&h(QuantityStepper_default,null),notice&&h("b\
utton",{type:"button",className:"omega-button",onClick:close_notice},"Back"),notice?h("button",{type:"button",className:"omega-button is-solid",disabled:!ship_key||
is_sent,onClick:continue_notice},"Continue"):h("button",{type:"button",className:"omega-button is-solid",disabled:is_sent,onClick:add_to_cart},is_edit?"Update c\
art":"Add to cart"))},PriceFooter_default=PriceFooter;var RateTable=()=>{let{rates,unit_word}=useOmega();return rates.length?h("table",null,h("thead",null,h("tr",null,h("th",{colSpan:2},"Rate per ",unit_word))),h("\
tbody",null,map(rates,row=>h("tr",{key:row.label,className:row.is_active?"is-active":"","aria-current":row.is_active||void 0},h("td",null,row.label),h("td",{className:"\
omega-right"},money(row.rate_cents)))))):null},RateTable_default=RateTable;var ProductPanel=()=>{let{products,form,catalog,is_mobile_view,unit_label,outer,outer_part}=useOmega(),[is_broken,set_is_broken]=useState(!1),media=first(products.
media),url=isString(media)?media:media?.url,inches=size=>size&&`${size}"`,rows=form.mode==="Unit"?[["Order by",catalog.root?unit_label(form.unit):""],["Quantity",
form.quantity]]:[["Order as",form.mode],["Feet",form.feet],["Boxes",form.boxes],["Width",inches(form.width)],["Height",inches(form.height)],["Length",inches(form.
rail_length)],["Instructions",form.instructions===OTHER?form.note||OTHER:form.instructions],["Thumbnail",form.has_thumbnail?"Yes":""],["Outer frame",outer_part?
`${outer_part.sku}${outer?`, ${outer.width}" × ${outer.height}"`:""}`:""],["Joined together",outer_part&&form.is_stacked?"Yes":""],["Notes",form.extra_note],["\
Quantity",form.mode&&form.mode!=="Length"?form.quantity:""]],shown=filter(rows,row=>!!row[1]);return h("div",{className:"omega-side"},h("div",{className:"omega-\
photo"},url&&!is_broken?h("img",{src:url,alt:"",onError:()=>set_is_broken(!0)}):h("span",null,"No photo supplied")),h("div",null,h("p",{className:"omega-name"},
products.name),h("p",{className:"omega-hint"},"Part ",products.sku_id),h(RateTable_default,null)),!is_mobile_view&&h("div",null,h("h3",null,"Customizations appl\
ied"),h("table",null,h("tbody",null,map(shown,([label,value])=>h("tr",{key:label},h("td",{className:"omega-dim"},label),h("td",null,value))),!shown.length&&h("t\
r",null,h("td",{className:"omega-dim"},"Nothing chosen yet"))))))},ProductPanel_default=ProductPanel;var MobileLayout=()=>h(Fragment,null,h("div",{className:"omega-body"},h(ProductPanel_default,null),h(OrderFields_default,null)),h(PriceFooter_default,null)),MobileLayout_default=MobileLayout;var WebLayout=()=>h(Fragment,null,h("div",{className:"omega-body"},h(ProductPanel_default,null),h(OrderFields_default,null)),h(PriceFooter_default,null)),WebLayout_default=WebLayout;var Communication=class{static post_message_to_parent(type,payload){let message=JSON.stringify({type,payload}),native=window.ReactNativeWebView;native?native.postMessage(
message):window.parent.postMessage(message,"*")}};var ANOTHER_PRODUCT="another_product",focus_field=field=>requestAnimationFrame(()=>{let element=document.querySelector(`[data-field="${field}"]`);element?.focus(
{preventScroll:!0}),element?.scrollIntoView({block:"center"})}),useOmegaModifiers=(initial_data,is_mobile_view)=>{let data=useMemo(()=>normalize(initial_data),[
initial_data]),catalog=useMemo(()=>read_catalog(data),[data]),is_edit=!!data.cart_item_id,[restored]=useState(()=>{if(!is_edit)return{form:starting_form(catalog),
notices:[]};let{form:saved,notices}=restore_form(catalog,data.applied_modifiers,data.quantity);return{form:{...saved,...data.saved_extras,has_outer:!!data.saved_extras.
outer_sku},notices}}),[form,set_form]=useState(restored.form),[problem,set_problem]=useState(null),[notice,set_notice]=useState(null),[ship_key,set_ship_key]=useState(
""),[is_sent,set_is_sent]=useState(!1),[is_closing,set_is_closing]=useState(!1),sent_ref=useRef(!1),timer_ref=useRef(void 0);useEffect(()=>()=>clearTimeout(timer_ref.
current),[]);let result=useMemo(()=>quote_form(catalog,form),[catalog,form]),outer_part=form.has_outer?find(data.outer_frames,{sku:form.outer_sku}):void 0,outer=useMemo(
()=>quote_outer(catalog,form,outer_part),[catalog,form,outer_part]),rates=useMemo(()=>rate_rows(catalog,result),[catalog,result]),{part,root,by_id}=catalog,is_box=is_sold_by_box(
catalog,form),step=form.mode==="Unit"&&!is_box?part?.order_multiple??1:1,minimum=form.mode==="Unit"&&!is_box?Math.max(part?.min_quantity??1,step):1,unit_word=part?.
kind==="unit"?(part.unit_name||"unit").toLowerCase():"ft",change=patch=>{set_problem(null),set_is_closing(!1),set_form(old=>({...old,...patch}))},choose_mode=mode=>mode!==
form.mode&&change(fresh_form(catalog,mode)),choose_unit=unit=>unit!==form.unit&&change(fresh_form(catalog,"Unit",unit)),report=found=>{set_problem(found),focus_field(
found.field)},send=(ship_label="")=>{if(sent_ref.current||!result.ok)return;let selected_modifiers=build_modifiers(catalog,form,result,data.products.pricing.price,
ship_label);if(!selected_modifiers){console.error(`Omega ${data.products.sku_id}: not sent, a modifier or option is missing`),set_notice(null),set_problem({field:"\
mode",message:NO_PRICE_MESSAGE});return}sent_ref.current=!0,set_is_sent(!0),timer_ref.current=setTimeout(()=>{sent_ref.current=!1,set_is_sent(!1)},RESEND_DELAY_MS),
Communication.post_message_to_parent("ADD_TO_CART",{cart_item_id:data.cart_item_id,selected_modifiers,quantity:result.cart_quantity,configured_price:result.unit_price_cents/
100,sku_id:data.products.sku_id,extras:data.has_extras&&form.mode!=="Unit"?{note:form.extra_note.trim(),join_fee:result.join_fee_cents/100,outer_frame:outer_part&&
outer?.result.ok?{sku:outer_part.sku,width:outer.width,height:outer.height,is_stacked:form.is_stacked,unit_price:outer.result.unit_price_cents/100,join_fee:outer.
result.join_fee_cents/100}:null}:void 0})},add_to_cart=()=>{let found=find_problem(form,result,outer);if(found)return report(found);if(!part||!result.ok)return;
let choices=STOCK_NOTICE_ENABLED&&BASE_WAREHOUSE!==null?ship_choices(part,order_of(catalog,form),result,BASE_WAREHOUSE,n=>plural(unit_word,n)):null;if(!choices||
BASE_WAREHOUSE===null)return send();let show=n=>`${Number(n.toFixed(1)).toLocaleString("en-US")} ${plural(unit_word,n)}`,needed=result.stock_needed,enough=CUT_MODES.
includes(form.mode)?needed:part.kind==="moulding"?8:1,others=filter(map(WAREHOUSES,(name,i)=>({name,i,stock:part.stock[i]})),w=>w.i!==BASE_WAREHOUSE&&w.stock>=enough);
set_ship_key(""),set_notice({home:show(Math.max(0,part.stock[BASE_WAREHOUSE])),needed:`${show(needed)}`,elsewhere:map(others,w=>`${w.name} ${show(Math.min(w.stock,
needed))}`),choices:[...choices,{key:ANOTHER_PRODUCT,label:"Choose another product"}]}),focus_field("ship")},continue_notice=()=>{let choice=notice?.choices.find(
c=>c.key===ship_key);if(choice){if(choice.key!==ANOTHER_PRODUCT)return send(choice.label);set_notice(null),set_form(starting_form(catalog)),set_is_closing(!0)}};
return{...data,catalog,form,result,outer,outer_part,rates,problem,notice,ship_key,is_edit,is_sent,is_closing,is_mobile_view,is_box,minimum,unit_word,restore_notices:restored.
notices,length_edit_notice:is_edit&&form.mode==="Length"&&data.quantity>1?LENGTH_EDIT_MESSAGE:"",instructions:instruction_modifier(catalog,form.mode),thumbnail:form.
mode==="Chop"&&root?by_id(`${root.unique_id}-CHOP-THUMB`):void 0,size_modifier:end=>root?by_id(`${root.unique_id}-${end}`):void 0,has_error:field=>problem?.field===
field,unit_label:unit=>unit===BOX&&part?`Box of ${part.units_per_box}`:unit,change,choose_mode,choose_unit,add_to_cart,continue_notice,choose_ship:set_ship_key,
close_notice:()=>set_notice(null),step_by:direction=>change({quantity:step_quantity(form.quantity,direction,step,minimum)})}};var ErrorBoundary=class extends Component{state={has_error:!1};static getDerivedStateFromError(){return{has_error:!0}}render(){return this.state.has_error?h("p",
{className:"omega-note is-stop",role:"alert"},LOAD_ERROR_MESSAGE):this.props.children}},DESKTOP="(min-width: 750px)",SHORT_HEIGHT=460,useViewport=()=>{let[view,
set_view]=useState({is_desktop:window.matchMedia(DESKTOP).matches,height:0});return useEffect(()=>{let visual=window.visualViewport,update=()=>set_view({is_desktop:window.
matchMedia(DESKTOP).matches,height:Math.round(visual?.height??window.innerHeight)});return update(),window.addEventListener("resize",update),visual?.addEventListener(
"resize",update),()=>{window.removeEventListener("resize",update),visual?.removeEventListener("resize",update)}},[]),view},Screen=({initial_data})=>{let{is_desktop,
height}=useViewport(),is_mobile_view=!(initial_data.is_web&&is_desktop),is_short=is_mobile_view&&height>0&&height<SHORT_HEIGHT,value=useOmegaModifiers(initial_data,
is_mobile_view);return useEffect(()=>{is_short&&document.activeElement?.scrollIntoView({block:"center"})},[is_short,height]),h(OmegaContext.Provider,{value},h("\
div",{className:`omega ${is_mobile_view?"is-mobile":"is-web"} ${is_short?"is-short":""}`,style:height?{height}:void 0},is_mobile_view?h(MobileLayout_default,null):
h(WebLayout_default,null)))},OmegaModifiers=({initial_data})=>h(ErrorBoundary,null,h(Screen,{initial_data})),OmegaModifiers_default=OmegaModifiers;var LOAD_TIMEOUT_MS=1e4,parse_host_data=raw=>{let value=raw;if(typeof raw=="string")try{value=JSON.parse(raw)}catch{return null}if(!isPlainObject(value))return null;
let{products,modifiers}=value;return isPlainObject(products)&&!isEmpty(products)&&isArray(modifiers)?value:null},current=null,subscribers=new Set,on_message=event=>{
current||event.source!==window.parent||(current=parse_host_data(event.data),current&&subscribers.forEach(notify=>notify()))};typeof window<"u"&&(current=parse_host_data(
window.INITIAL_DATA),window.addEventListener("message",on_message));var subscribe=notify=>(subscribers.add(notify),()=>{subscribers.delete(notify)}),useHostData=()=>{
let data=useSyncExternalStore(subscribe,()=>current),[has_timed_out,set_has_timed_out]=useState(!1);return useEffect(()=>{let timer=setTimeout(()=>set_has_timed_out(
!0),LOAD_TIMEOUT_MS);return()=>clearTimeout(timer)},[]),{data,has_timed_out}};var Hosted=()=>{let{data,has_timed_out}=useHostData();return data?h(OmegaModifiers_default,{initial_data:data}):h("p",{role:"status"},has_timed_out?LOAD_ERROR_MESSAGE:
"Loading...")};createRoot(document.getElementById("root")).render(h(Hosted,null));})();
