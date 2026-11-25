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

function renderFeatured(items) {
	if (!Array.isArray(items) || items.length === 0) {
		throw new Error("Die Liste der vorgestellten Ziele ist leer oder ungültig.");
	}

	const cards = document.createDocumentFragment();
	for (const item of items) {
		if (!item.name || !item.category || !item.summary || !item.image || !item.imageAlt) {
			throw new Error(`Das Ausflugsziel "${item.name || "unbekannt"}" ist unvollständig.`);
		}

		const card = element("article", "destination-card");
		card.setAttribute("role", "listitem");

		const image = element("div", "destination-image");
		const photo = element("img", "destination-photo");
		photo.src = item.image;
		photo.alt = item.imageAlt;
		image.append(photo);

		const copy = element("div", "destination-copy");
		copy.append(
			element("p", "eyebrow", item.category),
			element("h3", "", item.name),
			element("p", "", item.summary)
		);
		const showButton = element("button", "destination-show", "Anzeigen");
		showButton.type = "button";
		showButton.disabled = true;
		copy.append(showButton);

		card.append(image, copy);
		cards.append(card);
	}

	const moreCard = element("article", "destination-card destination-more-card");
	moreCard.setAttribute("role", "listitem");
	moreCard.setAttribute("aria-label", "Weitere Ausflugsziele anschauen");
	const moreContent = element("div", "destination-more-content");
	moreContent.append(
		element("span", "destination-more-label", "weitere anschauen"),
		element("span", "destination-more-arrow", "→")
	);
	moreCard.append(moreContent);
	cards.append(moreCard);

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

	window.addEventListener("resize", () => {
		if (window.innerWidth > 900) updateMenu(false);
	});
}

function initializeEvents() {
	for (const item of document.querySelectorAll(".event-item")) {
		const toggle = item.querySelector(".event-summary");
		if (!toggle) continue;

		let isPinnedOpen = false;
		let isHovered = false;
		const updateExpandedState = () => {
			const isKeyboardFocused = toggle.matches(":focus-visible");
			const isExpanded = isPinnedOpen || isHovered || isKeyboardFocused;
			item.classList.toggle("is-expanded", isPinnedOpen);
			item.classList.toggle("is-hovered", isHovered);
			item.classList.toggle("is-keyboard-focused", isKeyboardFocused);
			toggle.setAttribute("aria-expanded", String(isExpanded));
		};

		toggle.addEventListener("click", () => {
			isPinnedOpen = !isPinnedOpen;
			updateExpandedState();
		});
		item.addEventListener("pointerenter", (event) => {
			if (event.pointerType === "touch") return;
			isHovered = true;
			updateExpandedState();
		});
		item.addEventListener("pointerleave", (event) => {
			if (event.pointerType === "touch") return;
			isHovered = false;
			updateExpandedState();
		});
		item.addEventListener("focusin", updateExpandedState);
		item.addEventListener("focusout", updateExpandedState);
	}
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
		const snapStart = track.getBoundingClientRect().left
			+ Number.parseFloat(window.getComputedStyle(track).scrollPaddingLeft);
		const currentIndex = cards.reduce((closestIndex, card, index) => {
			const cardLeft = card.getBoundingClientRect().left;
			const closestCardLeft = cards[closestIndex].getBoundingClientRect().left;
			return Math.abs(cardLeft - snapStart) < Math.abs(closestCardLeft - snapStart)
				? index
				: closestIndex;
		}, 0);
		const target = cards[currentIndex + direction];
		if (!target) return;

		const targetLeft = track.scrollLeft + target.getBoundingClientRect().left - snapStart;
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

		const scroll = (direction) => {
			const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
			if (track.classList.contains("destination-track")) {
				const cards = [...track.children];
				const snapStart = track.getBoundingClientRect().left
					+ Number.parseFloat(window.getComputedStyle(track).scrollPaddingLeft);
				const currentIndex = cards.reduce((closestIndex, card, index) => {
					const distance = Math.abs(card.getBoundingClientRect().left - snapStart);
					const closestDistance = Math.abs(cards[closestIndex].getBoundingClientRect().left - snapStart);
					return distance < closestDistance ? index : closestIndex;
				}, 0);
				const target = cards[currentIndex + direction];
				if (!target) return;
				track.scrollTo({
					left: track.scrollLeft + target.getBoundingClientRect().left - snapStart,
					behavior
				});
				return;
			}

			track.scrollBy({
				left: direction * track.clientWidth * 0.85,
				behavior
			});
		};

		previous.addEventListener("click", () => scroll(-1));
		next.addEventListener("click", () => scroll(1));
		track.addEventListener("scroll", updateControls, { passive: true });
		window.addEventListener("resize", updateControls);
		updateControls();
		carouselControlRefreshers.push(updateControls);
	}
}

async function loadFeatured() {
	if (!featuredTrack) return;

	try {
		const response = await fetch("data/koenigsforst.json", { cache: "no-cache" });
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
initializeEvents();
initializeImageCarousel();
initializeCarousels();
loadFeatured();
