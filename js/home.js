
/* =====================================
   CAMPrENT - HOME PACKAGE
   Rating, Search, dan Sorting
===================================== */

/* FORMAT HARGA RUPIAH */
function formatHomeRupiah(price) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(Number(price) || 0);
}

/* DATA PAKET CAMPING */
let publicPackages = [];

/* ELEMENT HTML */
const packageList = document.getElementById("packageList");
const packageSearch = document.getElementById("packageSearch");
const packageSort = document.getElementById("packageSort");

/* AMBIL RATING PAKET */
function getPackageRating(item) {
    const rating = Number(
        item.rating ?? item.average_rating
    );

    return Number.isFinite(rating) && rating >= 0 && rating <= 5
        ? rating
        : null;
}

/* AMBIL JUMLAH ULASAN */
function getReviewCount(item) {
    const count = Number(
        item.review_count ?? item.total_reviews
    );

    return Number.isInteger(count) && count >= 0 ? count : 0;
}

/* TAMPILKAN RATING */
function createPackageRating(item) {
    const rating = getPackageRating(item);
    const reviewCount = getReviewCount(item);

    const ratingElement = document.createElement("div");
    ratingElement.className = "package-rating";

    if (rating === null) {
        ratingElement.textContent = "Belum ada rating";
        ratingElement.classList.add("rating-empty");
        return ratingElement;
    }

    const stars = document.createElement("span");
    stars.className = "rating-stars";
    stars.textContent = "★★★★★";

    const score = document.createElement("span");
    score.className = "rating-score";
    score.textContent = rating.toFixed(1);

    const reviews = document.createElement("span");
    reviews.className = "rating-reviews";
    reviews.textContent = `(${reviewCount} ulasan)`;

    ratingElement.setAttribute(
        "aria-label",
        `Rating ${rating.toFixed(1)} dari 5`
    );

    ratingElement.append(stars, score, reviews);

    return ratingElement;
}

/* PROSES SORTING */
function sortPackages(packages) {
    const sortValue = packageSort
        ? packageSort.value
        : "default";

    const sortedPackages = [...packages];

    switch (sortValue) {
        case "price-asc":
            sortedPackages.sort((a, b) =>
                Number(a.price) - Number(b.price)
            );
            break;

        case "price-desc":
            sortedPackages.sort((a, b) =>
                Number(b.price) - Number(a.price)
            );
            break;

        case "rating-desc":
            sortedPackages.sort((a, b) => {
                const ratingA = getPackageRating(a) ?? -1;
                const ratingB = getPackageRating(b) ?? -1;

                return ratingB - ratingA;
            });
            break;
    }

    return sortedPackages;
}

/* TAMPILKAN PAKET CAMPING */
function renderPublicPackages(keyword = "") {
    if (!packageList) return;

    packageList.replaceChildren();

    const normalizedKeyword = keyword.toLowerCase();

    const filteredPackages = publicPackages.filter(item =>
        String(item.name || "")
            .toLowerCase()
            .includes(normalizedKeyword)
    );

    const sortedPackages = sortPackages(filteredPackages);

    if (sortedPackages.length === 0) {
        const emptyState = document.createElement("div");
        emptyState.className = "empty-state";

        emptyState.textContent = keyword
            ? "Paket camping yang dicari tidak ditemukan."
            : "Belum ada paket camping yang tersedia.";

        packageList.appendChild(emptyState);
        return;
    }

    sortedPackages.forEach(item => {
        const card = document.createElement("article");
        card.className = "package-card";

        /* GAMBAR */
        const image = document.createElement("img");
        image.className = "package-image";
        image.src = item.image;
        image.alt = item.name || "Paket camping";

        image.onerror = function () {
            this.style.display = "none";
        };

        /* KONTEN */
        const content = document.createElement("div");
        content.className = "package-content";

        const title = document.createElement("h3");
        title.textContent = item.name || "Paket Camping";

        const rating = createPackageRating(item);

        const description = document.createElement("p");
        description.className = "package-description";
        description.textContent = item.description || "";

        const capacity = document.createElement("p");
        capacity.className = "package-capacity";
        capacity.textContent =
            `Kapasitas: ${item.capacity || 0} orang`;

        const price = document.createElement("p");
        price.className = "package-price";

        const billingUnit =
            item.billingUnit ?? item.billing_unit;

        const priceUnit = billingUnit === "trip"
            ? "perjalanan"
            : "malam";

        price.textContent =
            `${formatHomeRupiah(item.price)} / ${priceUnit}`;

        /* TOMBOL BOOKING */
        const button = document.createElement("button");
        button.className = "btn-book";
        button.type = "button";
        button.textContent = "Booking Sekarang";

        button.addEventListener("click", function () {
            startBooking(item.id);
        });

        content.append(
            title,
            rating,
            description,
            capacity,
            price,
            button
        );

        card.append(image, content);
        packageList.appendChild(card);
    });
}

/* AMBIL DATA DARI DATABASE */
async function displayPublicPackages() {
    if (!packageList) return;

    try {
        const response = await fetch("api/packages.php");

        if (!response.ok) {
            throw new Error("Gagal memuat paket camping.");
        }

        const packages = await response.json();

        if (!Array.isArray(packages)) {
            throw new Error("Format data paket tidak valid.");
        }

        publicPackages = packages;

        renderPublicPackages(
            packageSearch ? packageSearch.value.trim() : ""
        );

    } catch (error) {
        console.error("Gagal memuat paket:", error);

        packageList.textContent =
            "Paket camping tidak dapat dimuat. Pastikan server dan database aktif.";
    }
}

/* PENCARIAN PAKET */
if (packageSearch) {
    packageSearch.addEventListener("input", function () {
        renderPublicPackages(this.value.trim());
    });
}

/* PENGURUTAN PAKET */
if (packageSort) {
    packageSort.addEventListener("change", function () {
        renderPublicPackages(
            packageSearch ? packageSearch.value.trim() : ""
        );
    });
}

/* MULAI BOOKING */
function startBooking(packageId) {
    localStorage.setItem(
        "camprent_selected_package",
        String(packageId)
    );

    const currentUser = JSON.parse(
        sessionStorage.getItem("camprent_current_user")
    );

    if (!currentUser) {
        sessionStorage.setItem(
            "camprent_after_login",
            "booking"
        );

        openAuth("register");
        return;
    }

    if (currentUser.role !== "user") {
        alert("Silakan gunakan akun User untuk melakukan booking.");
        return;
    }

    window.location.href = "user/booking.html";
}

/* JALANKAN HALAMAN HOME */
displayPublicPackages();
