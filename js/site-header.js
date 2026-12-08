import { getApp, getApps, initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { collection, getDocs, getFirestore } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyCW0ggbCNlRftKoKb2x8GK5Vp8vxJ3Mgzk",
    authDomain: "database2026-7e4bd.firebaseapp.com",
    databaseURL: "https://database2026-7e4bd-default-rtdb.firebaseio.com",
    projectId: "database2026-7e4bd",
    storageBucket: "database2026-7e4bd.firebasestorage.app",
    messagingSenderId: "133541259769",
    appId: "1:133541259769:web:a6fb15ed00d35a79987528",
    measurementId: "G-PKWGQWZV9X"
};
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const database = getFirestore(app);

function compareNames(left, right) {
    return left.localeCompare(right, undefined, { numeric: true, sensitivity: "base" });
}

function addSeriesMenus(container, models) {
    const seriesGroups = new Map();
    for (const model of models) {
        const series = typeof model.Series === "string" && model.Series.trim()
            ? model.Series.trim()
            : "Other";
        const name = typeof model.Name === "string" && model.Name.trim()
            ? model.Name.trim()
            : "Unnamed model kit";
        if (!seriesGroups.has(series)) {
            seriesGroups.set(series, []);
        }
        seriesGroups.get(series).push({ id: model.id, name });
    }

    const seriesNames = [...seriesGroups.keys()].sort(compareNames);
    const menuItems = seriesNames.map((series) => {
        const seriesDetails = document.createElement("details");
        seriesDetails.className = "site-dropdown__series";
        seriesDetails.addEventListener("toggle", () => {
            if (seriesDetails.open) {
                document.querySelectorAll(".site-dropdown__series").forEach((otherDetails) => {
                    if (otherDetails !== seriesDetails) {
                        otherDetails.removeAttribute("open");
                    }
                });
            }
        });

        const summary = document.createElement("summary");
        summary.textContent = series;
        seriesDetails.append(summary);

        const modelMenu = document.createElement("nav");
        modelMenu.className = "site-dropdown__submenu";
        modelMenu.setAttribute("aria-label", `${series} model kits`);
        const seriesModels = seriesGroups.get(series).sort((left, right) => compareNames(left.name, right.name));
        for (const model of seriesModels) {
            const link = document.createElement("a");
            link.href = `modelDetail.html?id=${encodeURIComponent(model.id)}`;
            link.textContent = model.name;
            modelMenu.append(link);
        }
        seriesDetails.append(modelMenu);
        return seriesDetails;
    });

    container.replaceChildren(...menuItems);
}

async function loadModelKitMenus() {
    const containers = document.querySelectorAll("[data-model-kit-series-list]");
    if (containers.length === 0) {
        return;
    }

    for (const container of containers) {
        container.textContent = "Loading model kits...";
    }

    try {
        const snapshot = await getDocs(collection(database, "modelKits"));
        const models = snapshot.docs
            .map((document) => ({ ...document.data(), id: document.id }))
            .sort((left, right) => {
                const leftSeries = typeof left.Series === "string" ? left.Series.trim() : "Other";
                const rightSeries = typeof right.Series === "string" ? right.Series.trim() : "Other";
                const seriesOrder = compareNames(leftSeries || "Other", rightSeries || "Other");
                if (seriesOrder !== 0) {
                    return seriesOrder;
                }
                const leftName = typeof left.Name === "string" ? left.Name.trim() : "";
                const rightName = typeof right.Name === "string" ? right.Name.trim() : "";
                return compareNames(leftName, rightName);
            });

        for (const container of containers) {
            if (models.length === 0) {
                container.textContent = "No model kits available.";
            } else {
                addSeriesMenus(container, models);
            }
        }
    } catch (error) {
        console.error("Unable to load model kits for the site navigation.", error);
        for (const container of containers) {
            container.textContent = "Unable to load model kits.";
        }
    }
}

loadModelKitMenus();
