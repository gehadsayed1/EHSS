export interface HazardIcon {
  class: string
  name_en: string
  name_ar: string
  icon: string
  link: string
  svg_string: string
}

export const hazardIcons: HazardIcon[] = [
  {"class":"1","name_en":"Explosives","name_ar":"مادة متفجرة","icon":"💥","link":"/images/explosive-hazard-class1.png","svg_string":"<svg viewBox='0 0 100 100'><rect x='10' y='10' width='80' height='80' transform='rotate(45 50 50)' fill='#ff9933'/><text x='50' y='55' font-size='28' text-anchor='middle'>1</text></svg>"},
  {"class":"1.1","name_en":"Explosives (mass explosion risk)","name_ar":"مادة متفجرة (خطر انفجار جماعي)","icon":"💣","link":"/images/explosive-hazard-mass-explosion-class1.1.png","svg_string":"<svg viewBox='0 0 100 100'><rect x='10' y='10' width='80' height='80' transform='rotate(45 50 50)' fill='#ff9933'/><text x='50' y='55' font-size='28' text-anchor='middle'>1.1</text></svg>"},
  {"class":"1.2","name_en":"Explosives (projectile risk)","name_ar":"مادة متفجرة (خطر المقذوفات)","icon":"🚀","link":"/images/explosive-hazard-mass-explosion-class1.2.png","svg_string":"<svg viewBox='0 0 100 100'><rect x='10' y='10' width='80' height='80' transform='rotate(45 50 50)' fill='#ff9933'/><text x='50' y='55' font-size='28' text-anchor='middle'>1.2</text></svg>"},
  {"class":"1.3","name_en":"Explosives (fire hazard)","name_ar":"مادة متفجرة (خطر حريق)","icon":"🔥💥","link":"/images/explosive-hazard-fireHazard-class1.3.png","svg_string":"<svg viewBox='0 0 100 100'><rect x='10' y='10' width='80' height='80' transform='rotate(45 50 50)' fill='#ff9933'/><text x='50' y='55' font-size='28' text-anchor='middle'>1.3</text></svg>"},
  {"class":"1.4","name_en":"Explosives (minor)","name_ar":"مادة متفجرة (صغيرة)","icon":"⚠️","link":"/images/explosive-hazard-explosive-minior-class1.4.png","svg_string":"<svg viewBox='0 0 100 100'><rect x='10' y='10' width='80' height='80' transform='rotate(45 50 50)' fill='#ff9933'/><text x='50' y='55' font-size='28' text-anchor='middle'>1.4</text></svg>"},
  {"class":"1.5","name_en":"Very insensitive explosives","name_ar":"مادة متفجرة غير حساسة جدًا","icon":"🧨","link":"/images/explosive-hazard-explosive-sensetive-class1.5.png","svg_string":"<svg viewBox='0 0 100 100'><rect x='10' y='10' width='80' height='80' transform='rotate(45 50 50)' fill='#ff9933'/><text x='50' y='55' font-size='28' text-anchor='middle'>1.5</text></svg>"},
  {"class":"1.6","name_en":"Extremely insensitive","name_ar":"مادة متفجرة غير حساسة للغاية","icon":"⚡💥","link":"/images/explosive-hazard-explosive-extremelySensetive-class1.6.png","svg_string":"<svg viewBox='0 0 100 100'><rect x='10' y='10' width='80' height='80' transform='rotate(45 50 50)' fill='#ff9933'/><text x='50' y='55' font-size='28' text-anchor='middle'>1.6</text></svg>"},
  {"class":"2.1","name_en":"Flammable Gas","name_ar":"غاز قابل للاشتعال","icon":"🔥","link":"/images/FlamableGas-hazard-class2.1.png","svg_string":"<svg viewBox='0 0 100 100'><rect x='10' y='10' width='80' height='80' transform='rotate(45 50 50)' fill='#ff3333'/><text x='50' y='55' font-size='28' text-anchor='middle'>2.1</text></svg>"},
  {"class":"2.2","name_en":"Non-Flammable Gas","name_ar":"غاز غير قابل للاشتعال","icon":"💨","link":"/images/NonFlamableGas-hazard-class2.2.png","svg_string":"<svg viewBox='0 0 100 100'><rect x='10' y='10' width='80' height='80' transform='rotate(45 50 50)' fill='#66cc66'/><text x='50' y='55' font-size='28' text-anchor='middle'>2.2</text></svg>"},
  {"class":"2.3","name_en":"Toxic Gas","name_ar":"غاز سام","icon":"☠️","link":"/images/ToxicGas-hazard-class2.3.png","svg_string":"<svg viewBox='0 0 100 100'><rect x='10' y='10' width='80' height='80' transform='rotate(45 50 50)' fill='white'/><text x='50' y='55' font-size='28' text-anchor='middle'>2.3</text></svg>"},
  {"class":"3","name_en":"Flammable Liquid","name_ar":"سائل قابل للاشتعال","icon":"🔥","link":"/images/flamableLiquid-hazard-class3.png","svg_string":"<svg viewBox='0 0 100 100'><rect x='10' y='10' width='80' height='80' transform='rotate(45 50 50)' fill='#ff3333'/><text x='50' y='55' font-size='28' text-anchor='middle'>3</text></svg>"},
  {"class":"4.1","name_en":"Flammable Solid","name_ar":"صلب قابل للاشتعال","icon":"🔥","link":"/images/flamableSolid-hazard-class4.1.jfif","svg_string":"<svg viewBox='0 0 100 100'><rect x='10' y='10' width='80' height='80' transform='rotate(45 50 50)' fill='white'/><text x='50' y='55' font-size='28' text-anchor='middle'>4.1</text></svg>"},
  {"class":"4.2","name_en":"Spontaneously Combustible","name_ar":"اشتعال تلقائي","icon":"🔥","link":"/images/SpontaneouslyCombustible-hazard-class4.2.png","svg_string":"<svg viewBox='0 0 100 100'><rect x='10' y='10' width='80' height='80' transform='rotate(45 50 50)' fill='#ffcc33'/><text x='50' y='55' font-size='28' text-anchor='middle'>4.2</text></svg>"},
  {"class":"4.3","name_en":"Dangerous When Wet","name_ar":"خطر عند ملامسته للماء","icon":"💧","link":"/images/DangerWhenWet-hazard-class4.3.png","svg_string":"<svg viewBox='0 0 100 100'><rect x='10' y='10' width='80' height='80' transform='rotate(45 50 50)' fill='#3366cc'/><text x='50' y='55' font-size='28' text-anchor='middle'>4.3</text></svg>"},
  {"class":"5.1","name_en":"Oxidizer","name_ar":"أكسدة","icon":"⚡","link":"/images/Oxidizer-hazard-class5.png","svg_string":"<svg viewBox='0 0 100 100'><rect x='10' y='10' width='80' height='80' transform='rotate(45 50 50)' fill='#ffcc00'/><text x='50' y='55' font-size='28' text-anchor='middle'>5.1</text></svg>"},
  {"class":"5.2","name_en":"Organic Peroxide","name_ar":"مركب عضوي مؤكسد","icon":"🔥","link":"/images/organicOxidizer-hazard-class5.2.png","svg_string":"<svg viewBox='0 0 100 100'><rect x='10' y='10' width='80' height='80' transform='rotate(45 50 50)' fill='#ff6666'/><text x='50' y='55' font-size='28' text-anchor='middle'>5.2</text></svg>"},
  {"class":"6.1","name_en":"Toxic","name_ar":"سامة","icon":"☠️","link":"/images/toxic-class6.1.png","svg_string":"<svg viewBox='0 0 100 100'><rect x='10' y='10' width='80' height='80' transform='rotate(45 50 50)' fill='white'/><text x='50' y='55' font-size='28' text-anchor='middle'>6.1</text></svg>"},
  {"class":"6.2","name_en":"Infectious Substance","name_ar":"مادة معدية","icon":"☣️","link":"/images/infectionSubstance-hazard-class6.2.png","svg_string":"<svg viewBox='0 0 100 100'><rect x='10' y='10' width='80' height='80' transform='rotate(45 50 50)' fill='white'/><text x='50' y='55' font-size='28' text-anchor='middle'>6.2</text></svg>"},
  {"class":"7","name_en":"Radioactive","name_ar":"مشع","icon":"☢️","link":"/images/Radioactive-hazard-class7.png","svg_string":"<svg viewBox='0 0 100 100'><rect x='10' y='10' width='80' height='80' transform='rotate(45 50 50)' fill='#ffff66'/><text x='50' y='55' font-size='28' text-anchor='middle'>7</text></svg>"},
  {"class":"8","name_en":"Corrosive","name_ar":"مادة آكلة","icon":"⚗️","link":"/images/corrosive-hazard-class8.png","svg_string":"<svg viewBox='0 0 100 100'><rect x='10' y='10' width='80' height='80' transform='rotate(45 50 50)' fill='white'/><text x='50' y='55' font-size='28' text-anchor='middle'>8</text></svg>"},
  {"class":"9","name_en":"Miscellaneous Dangerous Goods","name_ar":"مواد خطرة متنوعة","icon":"⚠️","link":"/images/miscellaneous-hazard-class9.png","svg_string":"<svg viewBox='0 0 100 100'><rect x='10' y='10' width='80' height='80' transform='rotate(45 50 50)' fill='white'/><text x='50' y='55' font-size='28' text-anchor='middle'>9</text></svg>"}
]

export const getHazardIconByClass = (iconClass: string): HazardIcon | undefined => {
  return hazardIcons.find(icon => icon.class === iconClass)
}

export const getHazardIconOptions = () => {
  return hazardIcons.map(icon => ({
    value: icon.class,
    label: `${icon.name_en} (${icon.name_ar})`,
    icon: icon.icon,
    link: icon.link,
    svg_string: icon.svg_string
  }))
}
