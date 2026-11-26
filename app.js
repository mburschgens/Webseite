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

function initializeCounters() {
	const facts = document.querySelector(".quick-facts");
	const counters = [...document.querySelectorAll(".quick-fact-count[data-count-target]")].map((counter) => ({
		target: Number(counter.dataset.countTarget),
		value: counter.querySelector(".quick-fact-count-value"),
		suffix: counter.closest(".quick-fact")?.querySelector("[data-count-suffix]")
	}));
	if (!facts || !counters.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

	for (const counter of counters) {
		counter.value.textContent = "0";
		if (counter.suffix) counter.suffix.style.visibility = "hidden";
	}

	const startCounting = () => {
		const startedAt = performance.now();
		const duration = 850;

		const update = (timestamp) => {
			const progress = Math.min((timestamp - startedAt) / duration, 1);
			for (const counter of counters) {
				counter.value.textContent = String(progress === 1 ? counter.target : Math.floor(counter.target * progress));
				if (progress === 1 && counter.suffix) counter.suffix.style.visibility = "visible";
			}
			if (progress < 1) requestAnimationFrame(update);
		};

		requestAnimationFrame(update);
	};

	if (!("IntersectionObserver" in window)) {
		startCounting();
		return;
	}

	const observer = new IntersectionObserver((entries) => {
		if (entries.some((entry) => entry.isIntersecting)) {
			observer.disconnect();
			startCounting();
		}
	}, { threshold: 0.1 });
	observer.observe(facts);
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
	const desktopHover = window.matchMedia("(min-width: 651px) and (hover: hover) and (pointer: fine)");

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
			if (event.pointerType === "touch" || !desktopHover.matches) return;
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

		const factCards = track.classList.contains("facts-track") ? [...track.children] : [];
		const getSnapStart = () => {
			const scrollPadding = Number.parseFloat(window.getComputedStyle(track).scrollPaddingLeft);
			return track.getBoundingClientRect().left + track.clientLeft + (Number.isFinite(scrollPadding) ? scrollPadding : 0);
		};
		const getClosestCardIndex = (cards, snapStart) => cards.reduce((closestIndex, card, index) => {
			const distance = Math.abs(card.getBoundingClientRect().left - snapStart);
			const closestDistance = Math.abs(cards[closestIndex].getBoundingClientRect().left - snapStart);
			return distance < closestDistance ? index : closestIndex;
		}, 0);
		const updateActiveFact = () => {
			if (!factCards.length) return -1;
			const activeIndex = getClosestCardIndex(factCards, getSnapStart());
			factCards.forEach((card, index) => {
				card.classList.toggle("fact-card-feature", index === activeIndex);
				card.classList.toggle("fact-card-secondary", index !== activeIndex);
			});
			return activeIndex;
		};

		const updateControls = () => {
			const activeFactIndex = updateActiveFact();
			const hasOverflow = track.scrollWidth > track.clientWidth + 1;
			const controls = previous.closest(".carousel-controls");
			if (controls) controls.hidden = !hasOverflow;
			if (activeFactIndex >= 0) {
				previous.disabled = activeFactIndex === 0;
				next.disabled = activeFactIndex === factCards.length - 1;
				return;
			}
			previous.disabled = track.scrollLeft <= 1;
			next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
		};

		const scroll = (direction) => {
			const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
			if (track.classList.contains("destination-track") || factCards.length) {
				const cards = [...track.children];
				const snapStart = getSnapStart();
				const currentIndex = getClosestCardIndex(cards, snapStart);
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

function getDistanceValue(value) {
	const match = value.match(/(\d+(?:[,.]\d+)?)\s*km/i);
	return match ? Number(match[1].replace(",", ".")) : Number.NaN;
}

function getDurationValue(value) {
	const hours = value.match(/(\d+)\s*(?:Std\.?|Stunden?)/i);
	const minutes = value.match(/(\d+)\s*(?:Min\.?|Minuten?)/i);
	if (!hours && !minutes) return Number.NaN;
	return Number(hours?.[1] || 0) * 60 + Number(minutes?.[1] || 0);
}

function getDifficultyValue(value) {
	const normalized = value.toLocaleLowerCase("de");
	if (normalized.includes("noch nicht")) return Number.NaN;
	if (normalized.includes("leicht") && normalized.includes("mittel")) return 2;
	if (normalized.includes("leicht")) return 1;
	if (normalized.includes("mittel") && normalized.includes("anspruchsvoll")) return 4;
	if (normalized.includes("anspruchsvoll")) return 5;
	if (normalized.includes("mittel")) return 3;
	return Number.NaN;
}

function createRouteCard(item, groupName, source, sourceUrl, order) {
	if (!item.name || !item.start || !item.distance || !item.duration || !item.difficulty) {
		throw new Error(`Die Route "${item.name || "unbekannt"}" ist unvollständig.`);
	}

	const card = element("article", "route-card");
	card.setAttribute("role", "listitem");
	card.dataset.order = String(order);
	card.dataset.distance = String(getDistanceValue(item.distance));
	card.dataset.duration = String(getDurationValue(item.duration));
	card.dataset.difficulty = String(getDifficultyValue(item.difficulty));

	const titleId = `route-titel-${order}`;
	card.setAttribute("aria-labelledby", titleId);
	const heading = element("h3", "", item.name);
	heading.id = titleId;

	const metadata = element("dl", "route-card-meta");
	for (const [label, value] of [
		["Strecke", item.distance],
		["Dauer", item.duration],
		["Anspruch", item.difficulty]
	]) {
		const pair = element("div");
		pair.append(element("dt", "", label), element("dd", "", value));
		metadata.append(pair);
	}

	const start = element("p", "route-card-start");
	start.append(element("strong", "", "Start: "), document.createTextNode(item.start));

	card.append(element("p", "eyebrow", groupName), heading, metadata, start);
	if (item.note) card.append(element("p", "route-card-note", item.note));

	const sourceLine = element("p", "route-card-source");
	sourceLine.append(document.createTextNode("Quelle: "));
	if (sourceUrl) {
		const link = element("a", "", source);
		link.href = sourceUrl;
		link.target = "_blank";
		link.rel = "noopener noreferrer";
		sourceLine.append(link);
	} else {
		sourceLine.append(document.createTextNode(source));
	}
	card.append(sourceLine);
	return card;
}

function initializeRouteDirectory() {
	const directory = document.querySelector("[data-route-directory]");
	if (!directory) return;

	const groupsByType = {
		"Markierte Rundwanderwege": "walking",
		"Längere Wandertouren": "walking",
		"Radfahren": "cycling",
		"Reitwege": "horse"
	};
	const sections = [...directory.querySelectorAll("[data-route-type]")];
	const statuses = sections.map((section) => section.querySelector("[data-route-status]")).filter(Boolean);

	const showError = (error) => {
		console.error(error);
		for (const status of statuses) {
			status.textContent = "Die Routen konnten nicht geladen werden. Bitte aktualisiere die Seite und versuche es erneut.";
			status.hidden = false;
		}
	};

	const sortCards = (track, mode) => {
		const cards = [...track.children];
		const [field, direction] = {
			"distance-asc": ["distance", 1],
			"distance-desc": ["distance", -1],
			"duration-asc": ["duration", 1],
			"difficulty-asc": ["difficulty", 1]
		}[mode] || ["order", 1];

		cards.sort((first, second) => {
			const firstValue = Number(first.dataset[field]);
			const secondValue = Number(second.dataset[field]);
			const firstKnown = Number.isFinite(firstValue);
			const secondKnown = Number.isFinite(secondValue);
			if (firstKnown !== secondKnown) return firstKnown ? -1 : 1;
			if (!firstKnown) return Number(first.dataset.order) - Number(second.dataset.order);
			return (firstValue - secondValue) * direction
				|| Number(first.dataset.order) - Number(second.dataset.order);
		});
		track.replaceChildren(...cards);
	};

	const loadRoutes = async () => {
		try {
			const response = await fetch("data/koenigsforst.json", { cache: "no-cache" });
			if (!response.ok) throw new Error(`Routen konnten nicht geladen werden: HTTP ${response.status}`);
			const data = await response.json();
			if (!Array.isArray(data.routes) || data.routes.length === 0) {
				throw new Error("Die Routendaten fehlen oder sind ungültig.");
			}

			const routeCards = new Map(sections.map((section) => [
				section.dataset.routeType,
				{ section, cards: [], count: 0 }
			]));
			let order = 0;
			for (const group of data.routes) {
				const type = groupsByType[group.group];
				const target = routeCards.get(type);
				if (!target || !Array.isArray(group.items)) {
					throw new Error(`Die Routengruppe "${group.group || "unbekannt"}" ist ungültig.`);
				}
				for (const item of group.items) {
					target.cards.push(createRouteCard(item, group.group, group.source, group.sourceUrl, order));
					target.count += 1;
					order += 1;
				}
			}

			for (const { section, cards, count } of routeCards.values()) {
				const track = section.querySelector("[data-route-track]");
				const status = section.querySelector("[data-route-status]");
				const countLabel = section.querySelector("[data-route-count]");
				if (!track || !status) throw new Error("Ein Routenelement auf der Seite fehlt.");
				track.setAttribute("role", "list");
				track.setAttribute("aria-label", `Routen: ${section.querySelector("h2")?.textContent || ""}`);
				track.replaceChildren(...cards);
				status.hidden = true;
				if (countLabel) countLabel.textContent = `${count} ${count === 1 ? "Eintrag" : "Einträge"}`;

				const sortControl = section.querySelector("[data-route-sort]");
				sortControl?.addEventListener("change", () => sortCards(track, sortControl.value));
			}
		} catch (error) {
			showError(error);
		}
	};

	loadRoutes();
}

initializeCounters();
initializeNoticePanel();
initializeMobileMenu();
initializeEvents();
initializeImageCarousel();
initializeCarousels();
loadFeatured();
initializeRouteDirectory();
