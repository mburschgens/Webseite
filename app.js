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

function initializeNoticePanel() {
	const panel = document.querySelector("[data-notice-panel]");
	const toggle = panel?.querySelector("[data-notice-toggle]");
	const content = panel?.querySelector(".notice-content");
	if (!panel || !toggle || !content) return;

	const shownKey = "koenigsforst-notice-shown";
	const collapsedKey = "koenigsforst-notice-collapsed";
	let hasBeenShown = false;
	let isCollapsed = false;

	try {
		hasBeenShown = sessionStorage.getItem(shownKey) === "true";
		isCollapsed = sessionStorage.getItem(collapsedKey) === "true";
	} catch (error) {
		console.warn("Der Meldungsstatus konnte nicht aus dieser Sitzung gelesen werden.", error);
	}

	if (hasBeenShown) {
		panel.classList.add("is-restored");
		requestAnimationFrame(() => panel.classList.remove("is-restored"));
	}

	const updatePanel = (collapsed, persist = false) => {
		panel.classList.toggle("is-collapsed", collapsed);
		content.hidden = collapsed;
		toggle.setAttribute("aria-expanded", String(!collapsed));
		toggle.setAttribute("aria-label", collapsed ? "Meldungen ausklappen" : "Meldungen einklappen");
		toggle.querySelector("span").textContent = collapsed ? "→" : "←";

		if (!persist) return;
		try {
			sessionStorage.setItem(collapsedKey, String(collapsed));
		} catch (error) {
			console.warn("Der Meldungsstatus konnte nicht für diese Sitzung gespeichert werden.", error);
		}
	};

	updatePanel(isCollapsed);
	toggle.addEventListener("click", () => {
		isCollapsed = !panel.classList.contains("is-collapsed");
		updatePanel(isCollapsed, true);
	});

	if (!hasBeenShown) {
		if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			panel.classList.add("is-entering");
			panel.addEventListener("animationend", () => panel.classList.remove("is-entering"), { once: true });
		}
		try {
			sessionStorage.setItem(shownKey, "true");
		} catch (error) {
			console.warn("Die Meldungsanimation konnte nicht für diese Sitzung gespeichert werden.", error);
		}
	}
}

function initializeMobileMenu() {
	const header = document.querySelector(".site-header");
	const toggle = header?.querySelector("[data-mobile-menu-toggle]");
	if (!header || !toggle) return;

	const updateMenu = (isOpen) => {
		header.classList.toggle("menu-open", isOpen);
		toggle.setAttribute("aria-expanded", String(isOpen));
		toggle.setAttribute("aria-label", isOpen ? "Menü schließen" : "Menü öffnen");
	};

	toggle.addEventListener("click", () => {
		updateMenu(toggle.getAttribute("aria-expanded") !== "true");
	});

	document.addEventListener("keydown", (event) => {
		if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
			updateMenu(false);
			toggle.focus();
		}
	});

	window.matchMedia("(min-width: 651px)").addEventListener("change", (event) => {
		if (event.matches) updateMenu(false);
	});
}

function initializeImageCarousel() {
	const carousel = document.querySelector("[data-image-carousel]");
	const track = carousel?.querySelector("[data-gallery-track]");
	const previous = carousel?.querySelector("[data-gallery-prev]");
	const next = carousel?.querySelector("[data-gallery-next]");
	if (!carousel || !track || !previous || !next || !track.children.length) return;
	const cards = [...track.children];

	const updateControls = () => {
		const hasOverflow = track.scrollWidth > track.clientWidth + 1;
		previous.hidden = !hasOverflow || track.scrollLeft <= 1;
		next.hidden = !hasOverflow;
		next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
	};

	const scrollToCard = (direction) => {
		const trackLeft = track.getBoundingClientRect().left;
		const currentIndex = cards.reduce((closestIndex, card, index) => {
			const cardLeft = card.getBoundingClientRect().left - trackLeft + track.scrollLeft;
			const closestCardLeft = cards[closestIndex].getBoundingClientRect().left - trackLeft + track.scrollLeft;
			return Math.abs(cardLeft - track.scrollLeft) < Math.abs(closestCardLeft - track.scrollLeft)
				? index
				: closestIndex;
		}, 0);
		const target = cards[currentIndex + direction];
		if (!target) return;

		const targetLeft = target.getBoundingClientRect().left - trackLeft + track.scrollLeft;
		track.scrollTo({
			left: targetLeft,
			behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
		});
	};

	previous.addEventListener("click", () => scrollToCard(-1));
	next.addEventListener("click", () => scrollToCard(1));
	track.addEventListener("scroll", updateControls, { passive: true });
	window.addEventListener("resize", updateControls);
	updateControls();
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

initializeNoticePanel();
initializeMobileMenu();
initializeImageCarousel();
initializeCarousels();
loadFeatured();
