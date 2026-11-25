"use strict";

const errorMessage = document.querySelector("#ladefehler");
const featuredTrack = document.querySelector("#startziele");
const carouselControlRefreshers = [];

function element(tag, className, text) {
	const node = document.createElement(tag);
	if (className) node.className = className;
	if (text !== undefined) node.textContent = text;
	return node;
}

function addStatus(parent, label) {
	parent.append(element("p", "status", label));
}

function addSource(parent, label, url) {
	const source = element("p", "source");
	source.append(document.createTextNode("Quelle: "));
	if (url) {
		const link = element("a", "", label);
		link.href = url;
		link.target = "_blank";
		link.rel = "noopener noreferrer";
		source.append(link);
	} else {
		source.append(document.createTextNode(label));
	}
	parent.append(source);
}

function renderFeatured(items) {
	if (!Array.isArray(items) || items.length === 0) {
		throw new Error("Die Liste der vorgestellten Ziele ist leer oder ungültig.");
	}

	const cards = document.createDocumentFragment();
	for (const item of items) {
		const card = element("article", "destination-card");
		card.setAttribute("role", "listitem");

		const image = element("div", "destination-image image-placeholder");
		image.setAttribute("role", "img");
		image.setAttribute("aria-label", `${item.name}: ${item.imageNote}`);
		image.append(element("span", "", "Fotografie folgt"));

		const copy = element("div", "destination-copy");
		copy.append(
			element("p", "eyebrow", "Vorgestelltes Ziel"),
			element("h3", "", item.name),
			element("p", "", item.summary)
		);
		if (item.status) addStatus(copy, item.status);
		if (item.source) addSource(copy, item.source, item.sourceUrl);

		card.append(image, copy);
		cards.append(card);
	}

	featuredTrack.replaceChildren(cards);
	for (const refreshControls of carouselControlRefreshers) refreshControls();
}

function initializeCarousels() {
	for (const carousel of document.querySelectorAll("[data-carousel]")) {
		const track = carousel.querySelector("[data-carousel-track]") || carousel;
		const previous = carousel.querySelector("[data-carousel-prev]")
			|| document.querySelector(`[data-carousel-prev="${carousel.id}"]`);
		const next = carousel.querySelector("[data-carousel-next]")
			|| document.querySelector(`[data-carousel-next="${carousel.id}"]`);
		if (!track || !previous || !next) continue;

		const updateControls = () => {
			const hasOverflow = track.scrollWidth > track.clientWidth + 1;
			const controls = previous.closest(".carousel-controls");
			if (controls) controls.hidden = !hasOverflow;
			previous.disabled = track.scrollLeft <= 1;
			next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
		};

		previous.addEventListener("click", () => {
			track.scrollBy({
				left: -track.clientWidth * 0.85,
				behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
			});
		});
		next.addEventListener("click", () => {
			track.scrollBy({
				left: track.clientWidth * 0.85,
				behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
			});
		});
		track.addEventListener("scroll", updateControls, { passive: true });
		window.addEventListener("resize", updateControls);
		updateControls();
		carouselControlRefreshers.push(updateControls);
	}
}

async function loadFeatured() {
	if (!featuredTrack) return;

	try {
		const response = await fetch("data/koenigsforst.json");
		if (!response.ok) {
			throw new Error(`Ziele konnten nicht geladen werden: HTTP ${response.status}`);
		}
		const data = await response.json();
		renderFeatured(data.featured);
	} catch (error) {
		console.error(error);
		if (errorMessage) errorMessage.hidden = false;
	}
}

initializeCarousels();
loadFeatured();
