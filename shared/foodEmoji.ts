// Emoji de comida según el nombre del producto: lenguaje universal, sin datos extra ni imágenes.
const MAP: [RegExp, string][] = [
    [/hamburg|burger/, "🍔"], [/pizza/, "🍕"], [/hot ?dog|salchipapa|salchicha/, "🌭"], [/taco|burrito|quesadilla/, "🌮"],
    [/pollo|alita|broaster|frito/, "🍗"], [/papa|fritas/, "🍟"], [/sandwich|sánduche|sanduche|emparedado/, "🥪"],
    [/ensalada/, "🥗"], [/sushi|roll/, "🍣"], [/ceviche|camar|marisco|pescado|encebollado/, "🍤"], [/arroz|seco|menestra|almuerzo/, "🍛"],
    [/sopa|caldo|locro|yaguarlocro|sancocho/, "🍲"], [/espagueti|spaghetti|pasta|fideo|tallar/, "🍝"], [/carne|parrilla|asado|lomo|bistec|churrasco/, "🥩"],
    [/huevo|desayuno|tortilla/, "🍳"], [/empanada/, "🥟"], [/pan\b|pan de|tostada/, "🥖"],
    [/helado|nieve/, "🍨"], [/torta|pastel|postre|brownie|flan/, "🍰"], [/dona|donut/, "🍩"], [/galleta/, "🍪"],
    [/cafe|café|capuchino|espresso|latte/, "☕"], [/jugo|batido|smoothie|limonada/, "🥤"], [/cerveza/, "🍺"], [/agua|gaseosa|cola|bebida/, "🥤"], [/te\b|té\b/, "🍵"],
];
export function foodEmoji(name: string): string {
    const n = name.toLowerCase();
    for (const [re, e] of MAP) if (re.test(n)) return e;
    return "🍽️";
}
