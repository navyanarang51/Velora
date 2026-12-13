// Shop All catalogue, unchanged from the script that was inline in shop.html.
const catalogue = [
    {
        id: "soft-girl",
        name: "Soft Girl",
        images: [
            "img4.jpg",
            "img15.jpg",
            "img18.jpg",
            "img21.jpg",
            "img24.jpg",
            "img27.jpg",
            "img30.jpg"
        ]
    },
    {
        id: "old-fashion",
        name: "Old Fashion",
        images: [
            "img33.jpg",
            "img38.jpg",
            "img41.jpg",
            "img44.jpg",
            "img47.jpg",
            "img50.jpg",
            "img53.jpg"
        ]
    },
    {
        id: "minimal-chic",
        name: "Minimal Chic",
        images: [
            "img56.jpg",
            "img59.jpg",
            "img64.jpg",
            "img67.jpg",
            "img70.jpg",
            "img73.jpg"
        ]
    },
    {
        id: "street-style",
        name: "Street Style",
        images: [
            "img76.jpg",
            "img84.jpg",
            "img89.jpg",
            "img92.jpg",
            "img95.jpg",
            "img98.jpg"
        ]
    },
    {
        id: "romantic",
        name: "Romantic",
        images: [
            "img107.jpg",
            "img112.jpg",
            "img115.jpg",
            "img118.jpg",
            "img121.jpg",
            "img124.jpg"
        ]
    },
    {
        id: "coquette",
        name: "Coquette",
        images: [
            "img127.jpg",
            "img130.jpg",
            "img133.jpg",
            "img138.jpg",
            "img141.jpg",
            "img144.jpg",
            "img148.jpg",
            "img151.jpg"
        ]
    },
    {
        id: "edgy",
        name: "Edgy",
        images: [
            "img160.jpg",
            "img165.jpg",
            "img168.jpg",
            "img171.jpg",
            "img174.jpg",
            "img177.jpg",
            "img180.jpg"
        ]
    }
];

let productNumber = 0;

export const categories = catalogue.map(category => ({
    id: category.id,
    name: category.name,
    products: category.images.map(imageName => {
        productNumber++;

        return {
            id: "velora-" + productNumber,
            name: category.name + " Look " +
                String(productNumber).padStart(2, "0"),
            price: 799 + ((productNumber * 137) % 1200),
            image: imageName,
            category: category.name,
            categoryId: category.id
        };
    })
}));
