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

function localDateValue() {
	const today = new Date();
	return [
		today.getFullYear(),
		String(today.getMonth() + 1).padStart(2, "0"),
		String(today.getDate()).padStart(2, "0")
	].join("-");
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
	const moreLink = element("a", "destination-more-link");
	moreLink.href = "sehenswertes.html?v=20261203a";
	moreLink.setAttribute("aria-label", "Weitere Ausflugsziele anschauen");
	const moreContent = element("div", "destination-more-content");
	moreContent.append(
		element("span", "destination-more-label", "weitere anschauen"),
		element("span", "destination-more-arrow", "→")
	);
	moreLink.append(moreContent);
	moreCard.append(moreLink);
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

function initializeScrollToTop() {
	const button = document.querySelector("[data-scroll-to-top]");
	if (!button) return;

	const toggleVisibility = () => {
		const isVisible = window.scrollY > 300;
		if (isVisible) {
			button.removeAttribute("hidden");
		} else {
			button.setAttribute("hidden", "");
		}
	};

	button.addEventListener("click", () => {
		window.scrollTo({
			top: 0,
			behavior: "smooth"
		});
	});

	window.addEventListener("scroll", toggleVisibility, { passive: true });
	toggleVisibility();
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

function initializeLanguageToggle() {
	const button = document.querySelector("[data-language-toggle]");
	const notice = document.querySelector("[data-language-notice]");
	if (!button || !notice) return;

	button.addEventListener("click", () => {
		const englishSelected = button.textContent.trim() === "DE";
		button.textContent = englishSelected ? "EN" : "DE";
		button.setAttribute("aria-label", englishSelected
			? "EN ausgewählt, englische Übersetzung noch nicht verfügbar. Zu DE wechseln"
			: "DE ausgewählt. Zu EN wechseln");
		notice.hidden = !englishSelected;
	});
}

function initializeEvents() {
	const desktopHover = window.matchMedia("(min-width: 901px) and (hover: hover) and (pointer: fine)");

	for (const item of document.querySelectorAll(".event-item")) {
		const toggle = item.querySelector(".event-summary");
		if (!toggle) continue;

		let isPinnedOpen = false;
		let isHovered = false;
		const updateExpandedState = () => {
			const isKeyboardFocused = Boolean(item.querySelector(":focus-visible"));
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
		item.addEventListener("focusout", () => queueMicrotask(updateExpandedState));
		desktopHover.addEventListener("change", () => {
			if (!desktopHover.matches) isHovered = false;
			updateExpandedState();
		});
	}
}

async function loadHomeEvents() {
	const list = document.querySelector("[data-home-events]");
	const status = document.querySelector("[data-home-events-status]");
	if (!list || !status) return;

	status.textContent = "Die nächsten Veranstaltungen werden geladen …";
	try {
		const response = await fetch("data/koenigsforst.json", { cache: "no-cache" });
		if (!response.ok) throw new Error(`Veranstaltungen konnten nicht geladen werden: HTTP ${response.status}`);
		const data = await response.json();
		if (!Array.isArray(data.events)) throw new Error("Die Veranstaltungsliste fehlt oder ist ungültig.");
		const today = localDateValue();
		const events = data.events.map((event) => {
			if (!event.title || !event.startDate || !event.endDate || !event.dateLabel) {
				throw new Error(`Der Veranstaltungseintrag "${event.title || "unbekannt"}" ist unvollständig.`);
			}
			return event;
		}).filter((event) => event.endDate >= today)
			.sort((first, second) => first.startDate.localeCompare(second.startDate))
			.slice(0, 3);

		for (const event of events) {
			const item = element("article", "event-item");
			const toggle = element("button", "event-summary");
			toggle.type = "button";
			toggle.setAttribute("aria-expanded", "false");
			toggle.append(element("span", "event-name", event.title), element("span", "event-date", event.dateLabel));

			const details = element("div", "event-details");
			const registration = element("p");
			registration.append(element("span", "", "Anmeldung"));
			if (event.registrationUrl && event.registration) {
				const link = element("a", "", event.registration);
				link.href = event.registrationUrl;
				registration.append(link);
			} else {
				registration.append(document.createTextNode(event.registration || "Beim Veranstalter erfragen"));
			}
			const time = element("p");
			time.append(
				element("span", "", "Zeit & Dauer"),
				document.createTextNode([event.time, event.duration].filter(Boolean).join(" · ") || "Beim Veranstalter erfragen")
			);
			const location = element("p");
			location.append(
				element("span", "", "Ort"),
				document.createTextNode(event.location || "Beim Veranstalter erfragen")
			);
			details.append(registration, time, location);
			item.append(toggle, details);
			list.append(item);
		}
		status.textContent = events.length ? "" : "Zurzeit sind keine kommenden Veranstaltungen eingetragen.";
		initializeEvents();
	} catch (error) {
		console.error(error);
		status.textContent = "Die Veranstaltungen konnten nicht geladen werden. Bitte versuche es später erneut.";
	}
}

async function initializeActivitiesPage() {
	const page = document.querySelector("[data-activities-page]");
	if (!page) return;

	const form = page.querySelector("[data-activity-filters]");
	const search = page.querySelector("[data-activity-search]");
	const category = page.querySelector("[data-activity-category]");
	const dateFilter = page.querySelector("[data-activity-date]");
	const results = page.querySelector("[data-activity-results]");
	const resultCount = page.querySelector("[data-activity-count]");
	const emptyMessage = page.querySelector("[data-activity-empty]");
	const errorMessage = page.querySelector("[data-activity-error]");
	const dialog = page.querySelector("[data-activity-dialog]");
	const dialogCategory = dialog?.querySelector("[data-activity-dialog-category]");
	const dialogTitle = dialog?.querySelector("[data-activity-dialog-title]");
	const dialogBody = dialog?.querySelector("[data-activity-dialog-body]");
	const dialogClose = dialog?.querySelector("[data-activity-dialog-close]");
	if (!form || !search || !category || !dateFilter || !results || !resultCount
		|| !emptyMessage || !errorMessage || !dialog || !dialogCategory || !dialogTitle || !dialogBody || !dialogClose) return;

	const todayValue = localDateValue();

	const appendFact = (list, label, value, link) => {
		if (!value) return;
		list.append(element("dt", "", label));
		const description = element("dd");
		if (link) {
			const anchor = element("a", "", value);
			anchor.href = link;
			description.append(anchor);
		} else {
			description.textContent = value;
		}
		list.append(description);
	};

	const sharedSeriesValue = (occurrences, field) => (
		occurrences.every((occurrence) => occurrence[field] === occurrences[0][field])
			? occurrences[0][field]
			: null
	);

	const openDetails = (item) => {
		dialogCategory.textContent = item.category;
		dialogTitle.textContent = item.title;
		dialogBody.replaceChildren();
		dialogBody.append(
			element("p", "activity-dialog-description", item.description || item.text)
		);

		const facts = element("dl", "activity-dialog-facts");
		if (!item.occurrences && item.dateLabel) appendFact(facts, "Datum", item.dateLabel);
		if (!item.occurrences && item.startDate) appendFact(facts, "Uhrzeit", item.time || "Noch nicht bestätigt");
		if (item.schedule) appendFact(facts, "Zeiten", item.schedule);
		if (item.duration) appendFact(facts, "Dauer", item.duration);
		const location = item.occurrences ? sharedSeriesValue(item.occurrences, "location") : item.location;
		const price = item.occurrences ? sharedSeriesValue(item.occurrences, "price") : item.price;
		if (location) appendFact(facts, "Ort", location);
		if (price) appendFact(facts, "Kosten", price);
		if (!item.occurrences && item.registration) appendFact(facts, "Anmeldung", item.registration, item.registrationUrl);
		if (item.status) appendFact(facts, "Hinweis", item.status);
		if (facts.children.length) dialogBody.append(facts);
		if (item.occurrences) {
			dialogBody.append(element("h3", "activity-dialog-dates-heading", "Termine"));
			const dates = element("ul", "activity-dialog-dates");
			for (const occurrence of item.occurrences) {
				const entry = element("li");
				const time = element("time", "", occurrence.dateLabel);
				time.dateTime = occurrence.startDate;
				entry.append(time);
				if (occurrence.time) entry.append(document.createTextNode(` · ${occurrence.time}`));
				if (!location && occurrence.location) entry.append(element("span", "", `Ort: ${occurrence.location}`));
				if (!price && occurrence.price) entry.append(element("span", "", `Kosten: ${occurrence.price}`));
				if (occurrence.registration) {
					const registration = occurrence.registrationUrl
						? element("a", "", occurrence.registration)
						: element("span", "", occurrence.registration);
					if (occurrence.registrationUrl) registration.href = occurrence.registrationUrl;
					entry.append(registration);
				}
				dates.append(entry);
			}
			dialogBody.append(dates);
		}
		if (item.details) dialogBody.append(element("p", "activity-dialog-note", item.details));
		if (item.imageNote) dialogBody.append(element("p", "activity-dialog-note", item.imageNote));

		if (item.provider) {
			const providerUrl = item.occurrences ? sharedSeriesValue(item.occurrences, "providerUrl") : item.providerUrl;
			const provider = providerUrl
				? element("a", "activity-dialog-provider", `Weitere Informationen: ${item.provider}`)
				: element("p", "activity-dialog-provider", `Anbieter: ${item.provider}`);
			if (providerUrl) provider.href = providerUrl;
			dialogBody.append(provider);
		} else if (item.source) {
			const source = item.sourceUrl
				? element("a", "activity-dialog-provider", `Quelle: ${item.source}`)
				: element("p", "activity-dialog-provider", `Quelle: ${item.source}`);
			if (item.sourceUrl) source.href = item.sourceUrl;
			dialogBody.append(source);
		}

		dialog.showModal();
	};

	const createCard = (item) => {
		const card = element("article", "activity-card");
		const imageWrap = element("div", "activity-card-image");
		const image = element("img");
		image.src = item.image || "assets/Bilder/Wald-3-web.jpg";
		image.alt = "";
		image.loading = "lazy";
		imageWrap.append(image);

		const copy = element("div", "activity-card-copy");
		copy.append(element("p", "eyebrow", item.category));
		const dateLine = element("p", "activity-card-date");
		if (item.occurrences) {
			dateLine.textContent = "Termine";
		} else if (item.dateLabel) {
			const time = element("time", "", item.dateLabel);
			time.dateTime = item.startDate;
			dateLine.append(time, document.createTextNode(" · "));
			dateLine.append(document.createTextNode(item.time || "Uhrzeit noch nicht bestätigt"));
		} else {
			dateLine.textContent = item.schedule || "Aktivität ohne festen Termin";
		}
		copy.append(dateLine, element("h3", "activity-card-title", item.title));
		if (item.occurrences) {
			const dates = element("ul", "activity-card-dates");
			for (const occurrence of item.occurrences) {
				const entry = element("li");
				const time = element("time", "", occurrence.dateLabel);
				time.dateTime = occurrence.startDate;
				entry.append(time);
				if (occurrence.time) entry.append(document.createTextNode(` · ${occurrence.time}`));
				dates.append(entry);
			}
			copy.append(dates);
		}
		copy.append(element("p", "activity-card-description", item.description || item.text));
		if (item.imageNote) copy.append(element("p", "activity-card-description", item.imageNote));
		const locationValue = item.occurrences ? sharedSeriesValue(item.occurrences, "location") : item.location;
		if (locationValue) {
			const location = element("p", "activity-card-location");
			location.append(element("strong", "", "Ort: "), document.createTextNode(locationValue));
			copy.append(location);
		}

		const button = element("button", "activity-card-button", "Mehr erfahren");
		button.type = "button";
		button.addEventListener("click", () => openDetails(item));
		copy.append(button);
		card.append(imageWrap, copy);
		return card;
	};

	const renderResults = (items) => {
		const searchTerm = search.value.trim().toLocaleLowerCase("de");
		const selectedCategory = category.value;
		const selectedDate = dateFilter.value;
		const matching = items.filter((item) => {
			if (selectedCategory && item.category !== selectedCategory) return false;
			if (selectedDate && (!item.startDate || item.endDate < selectedDate)) return false;
			const searchable = [
				item.title, item.category, item.description, item.text, item.location, item.dateLabel
			].filter(Boolean).join(" ").toLocaleLowerCase("de");
			return !searchTerm || searchable.includes(searchTerm);
		}).sort((first, second) => {
			if (first.startDate && second.startDate) return first.startDate.localeCompare(second.startDate);
			if (first.startDate) return -1;
			if (second.startDate) return 1;
			return first.title.localeCompare(second.title, "de");
		});

		const series = new Map();
		const filtered = [];
		for (const item of matching) {
			if (!item.seriesId) {
				filtered.push(item);
			} else if (series.has(item.seriesId)) {
				series.get(item.seriesId).occurrences.push(item);
			} else {
				const group = { ...item, occurrences: [item] };
				series.set(item.seriesId, group);
				filtered.push(group);
			}
		}

		results.replaceChildren(...filtered.map(createCard));
		resultCount.textContent = `${filtered.length} ${filtered.length === 1 ? "Ergebnis" : "Ergebnisse"}`;
		emptyMessage.hidden = filtered.length !== 0;
	};

	try {
		const response = await fetch("data/koenigsforst.json", { cache: "no-cache" });
		if (!response.ok) throw new Error(`Aktivitäten konnten nicht geladen werden: HTTP ${response.status}`);
		const data = await response.json();
		if (!Array.isArray(data.activities) || !Array.isArray(data.events)) {
			throw new Error("Die Aktivitäten- und Veranstaltungseinträge fehlen oder sind ungültig.");
		}

		const activities = data.activities.map((item) => {
			if (!item.title || !item.category || !item.text) {
				throw new Error(`Der Aktivitätseintrag "${item.title || "unbekannt"}" ist unvollständig.`);
			}
			return { ...item, type: "activity" };
		});
		const events = data.events.map((item) => {
			if (!item.title || !item.category || !item.startDate || !item.endDate || !item.dateLabel) {
				throw new Error(`Der Veranstaltungseintrag "${item.title || "unbekannt"}" ist unvollständig.`);
			}
			return { ...item, type: "event" };
		}).filter((item) => item.endDate >= todayValue);
		const items = [...events, ...activities];

		const allOption = element("option", "", "Alle Themen");
		allOption.value = "";
		category.replaceChildren(allOption);
		const categories = [...new Set(items.map((item) => item.category))].sort((a, b) => a.localeCompare(b, "de"));
		const requestedCategory = new URLSearchParams(window.location.search).get("thema");
		const linkedCategories = ["Wandern", "Sport", "Natur & Lernen", "Familie & Kreatives"];
		if (linkedCategories.includes(requestedCategory) && !categories.includes(requestedCategory)) {
			categories.push(requestedCategory);
		}
		for (const name of categories) {
			const option = element("option", "", name);
			option.value = name;
			category.append(option);
		}
		if (linkedCategories.includes(requestedCategory)) category.value = requestedCategory;

		form.addEventListener("input", () => renderResults(items));
		form.addEventListener("change", (event) => {
			if (event.target !== search) renderResults(items);
		});
		form.addEventListener("reset", () => requestAnimationFrame(() => renderResults(items)));
		dialogClose.addEventListener("click", () => dialog.close());
		dialog.addEventListener("click", (event) => {
			if (event.target === dialog) dialog.close();
		});
		renderResults(items);
	} catch (error) {
		console.error(error);
		resultCount.textContent = "";
		errorMessage.hidden = false;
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
			if (controls) controls.hidden = !hasOverflow && !controls.classList.contains("route-slider-controls");
			previous.disabled = track.scrollLeft <= 1;
			next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
		};

		const scroll = (direction) => {
			const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
			if (track.classList.contains("destination-track") || track.classList.contains("route-track") || factCards.length) {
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

function initializeAttractionsPage() {
	const page = document.querySelector("[data-destinations-page]");
	if (!page) return;

	const map = page.querySelector("[data-destination-map]");
	const tiles = page.querySelector("[data-destination-map-tiles]");
	const markers = page.querySelector("[data-destination-map-markers]");
	const mapStatus = page.querySelector("[data-destination-map-status]");
	const filterButtons = [...page.querySelectorAll("[data-destination-filter]")];
	const results = page.querySelector("[data-destination-results]");
	const resultCount = page.querySelector("[data-destination-count]");
	const emptyMessage = page.querySelector("[data-destination-empty]");
	const errorMessage = page.querySelector("[data-destination-error]");
	const detailDialog = page.querySelector("[data-destination-detail-dialog]");
	const mapDialog = page.querySelector("[data-destination-map-dialog]");
	const mapFrame = page.querySelector("[data-destination-map-frame]");
	const mapDialogSlot = page.querySelector("[data-destination-map-dialog-slot]");
	const expandMap = page.querySelector("[data-destination-map-expand]");
	const closeMap = page.querySelector("[data-destination-map-close]");

	if (
		!map || !tiles || !markers || !mapStatus || !filterButtons.length || !results
		|| !resultCount || !emptyMessage || !errorMessage || !detailDialog
		|| !mapDialog || !mapFrame || !mapDialogSlot || !expandMap || !closeMap
	) return;

	const tileSize = 256;
	const project = (latitude, longitude, zoom) => {
		const scale = tileSize * 2 ** zoom;
		const boundedLatitude = Math.max(-85.05112878, Math.min(85.05112878, latitude));
		const radians = boundedLatitude * Math.PI / 180;
		return {
			x: (longitude + 180) / 360 * scale,
			y: (1 - Math.asinh(Math.tan(radians)) / Math.PI) / 2 * scale
		};
	};
	const unproject = (x, y, zoom) => {
		const scale = tileSize * 2 ** zoom;
		const longitude = x / scale * 360 - 180;
		const latitude = Math.atan(Math.sinh(Math.PI * (1 - 2 * y / scale))) * 180 / Math.PI;
		return { latitude, longitude };
	};
	const state = {
		center: { latitude: 50.933, longitude: 7.151 },
		zoom: 12,
		userChangedView: false
	};
	let destinations = [];
	let selectedCategory = "Alle";
	let hasTileError = false;
	let drag = null;
	let lastDetailTrigger = null;
	const returnSlot = mapFrame.parentElement;
	if (!returnSlot) return;

	const getVisibleDestinations = () => destinations.filter((destination) => (
		selectedCategory === "Alle" || destination.category === selectedCategory
	));

	const openDestinationDetails = (destination, trigger) => {
		const title = detailDialog.querySelector("[data-destination-detail-title]");
		const category = detailDialog.querySelector("[data-destination-detail-category]");
		const status = detailDialog.querySelector("[data-destination-detail-status]");
		const text = detailDialog.querySelector("[data-destination-detail-text]");
		const extra = detailDialog.querySelector("[data-destination-detail-extra]");
		const imageContainer = detailDialog.querySelector("[data-destination-detail-image]");
		const imageNote = detailDialog.querySelector("[data-destination-image-note]");
		const locationNote = detailDialog.querySelector("[data-destination-detail-location]");
		const source = detailDialog.querySelector("[data-destination-detail-source]");
		const directions = detailDialog.querySelector("[data-destination-detail-directions]");
		if (!title || !category || !status || !text || !extra || !imageContainer || !imageNote || !locationNote || !source || !directions) return;

		title.textContent = destination.name;
		category.textContent = destination.category;
		status.textContent = destination.status || "";
		status.hidden = !destination.status;
		text.textContent = destination.text;
		extra.textContent = destination.details || "";
		extra.hidden = !destination.details;
		imageContainer.replaceChildren();
		imageNote.hidden = !destination.imageIsIllustrative;
		if (destination.image) {
			const image = element("img", "", "");
			image.src = destination.image;
			image.alt = destination.imageAlt || "";
			image.decoding = "async";
			imageContainer.append(image);
		} else {
			imageContainer.append(element("p", "destination-image-placeholder", "Noch kein Foto vorhanden"));
		}

		const hasCoordinates = Array.isArray(destination.coordinates)
			&& destination.coordinates.length === 2
			&& destination.coordinates.every(Number.isFinite);
		locationNote.hidden = true;
		directions.hidden = !hasCoordinates;
		if (hasCoordinates) {
			const [latitude, longitude] = destination.coordinates;
			directions.href = `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=16/${latitude}/${longitude}`;
		}

		source.replaceChildren(document.createTextNode("Quelle: "));
		if (destination.sourceUrl) {
			const sourceLink = element("a", "", destination.source || destination.sourceUrl);
			sourceLink.href = destination.sourceUrl;
			sourceLink.target = "_blank";
			sourceLink.rel = "noopener noreferrer";
			source.append(sourceLink);
		} else {
			source.append(document.createTextNode(destination.source || "Noch nicht angegeben"));
		}

		lastDetailTrigger = trigger;
		detailDialog.showModal();
		detailDialog.querySelector("[data-destination-detail-close]")?.focus();
	};

	const renderCards = () => {
		const visible = getVisibleDestinations();
		const cards = visible.map((destination) => {
			const card = element("article", "destination-list-card");
			card.setAttribute("role", "listitem");

			const imageWrap = element("div", "destination-list-image");
			if (destination.image) {
				const image = element("img");
				image.src = destination.image;
				image.alt = destination.imageAlt || "";
				image.loading = "lazy";
				image.decoding = "async";
				imageWrap.append(image);
			} else {
				imageWrap.append(element("span", "destination-image-placeholder", "Foto noch nicht vorhanden"));
			}

			const copy = element("div", "destination-list-copy");
			copy.append(
				element("p", "eyebrow", destination.category),
				element("h3", "", destination.name),
				element("p", "destination-list-text", destination.text)
			);
			if (destination.status) copy.append(element("p", "destination-status", destination.status));

			const actions = element("div", "destination-list-actions");
			const details = element("button", "destination-detail-button", "Mehr erfahren");
			details.type = "button";
			details.addEventListener("click", () => openDestinationDetails(destination, details));
			actions.append(details);

			if (Array.isArray(destination.coordinates) && destination.coordinates.length === 2) {
				const [latitude, longitude] = destination.coordinates;
				const mapLink = element("a", "destination-directions-link", "In OpenStreetMap ansehen");
				mapLink.href = `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=16/${latitude}/${longitude}`;
				mapLink.target = "_blank";
				mapLink.rel = "noopener noreferrer";
				actions.append(mapLink);
			}

			copy.append(actions);
			card.append(imageWrap, copy);
			return card;
		});
		results.replaceChildren(...cards);
		emptyMessage.hidden = visible.length > 0;
		resultCount.textContent = `${visible.length} ${visible.length === 1 ? "Ort" : "Orte"} angezeigt.`;
	};

	const getFitView = (width, height, pointDestinations) => {
		const points = pointDestinations.map((destination) => project(
			destination.coordinates[0],
			destination.coordinates[1],
			17
		));
		for (let zoom = 17; zoom >= 8; zoom -= 1) {
			const projected = pointDestinations.map((destination) => project(
				destination.coordinates[0],
				destination.coordinates[1],
				zoom
			));
			const minX = Math.min(...projected.map((point) => point.x));
			const maxX = Math.max(...projected.map((point) => point.x));
			const minY = Math.min(...projected.map((point) => point.y));
			const maxY = Math.max(...projected.map((point) => point.y));
			if (maxX - minX <= width - 100 && maxY - minY <= height - 100) {
				return {
					zoom,
					center: unproject((minX + maxX) / 2, (minY + maxY) / 2, zoom)
				};
			}
		}
		return {
			zoom: 8,
			center: unproject(
				(Math.min(...points.map((point) => point.x)) + Math.max(...points.map((point) => point.x))) / 2,
				(Math.min(...points.map((point) => point.y)) + Math.max(...points.map((point) => point.y))) / 2,
				17
			)
		};
	};

	const updateMapStatus = (pointDestinations) => {
		const unlocatedCount = getVisibleDestinations().length - pointDestinations.length;
		const messages = [
			`${pointDestinations.length} ${pointDestinations.length === 1 ? "Ort" : "Orte"} auf der Karte`,
			unlocatedCount ? `${unlocatedCount} weitere in der Übersicht` : ""
		].filter(Boolean);
		if (hasTileError) messages.push("Die OpenStreetMap-Kartengrundlage konnte nicht vollständig geladen werden");
		mapStatus.textContent = `${messages.join("; ")}.`;
	};

	const renderMap = () => {
		const width = map.clientWidth;
		const height = map.clientHeight;
		if (!width || !height || !destinations.length) return;

		const pointDestinations = getVisibleDestinations().filter((destination) => (
			Array.isArray(destination.coordinates)
			&& destination.coordinates.length === 2
			&& destination.coordinates.every(Number.isFinite)
		));
		if (!pointDestinations.length) {
			tiles.replaceChildren();
			markers.replaceChildren();
			page.querySelector("[data-destination-map-world]").style.transform = "";
			delete map.dataset.selectedDestination;
			const popup = page.querySelector("[data-destination-map-popup]");
			if (popup) popup.hidden = true;
			mapStatus.textContent = "Für diese Kategorie werden keine Orte auf der Karte angezeigt.";
			return;
		}

		if (!state.userChangedView) Object.assign(state, getFitView(width, height, pointDestinations));
		const centerPoint = project(state.center.latitude, state.center.longitude, state.zoom);
		const firstX = Math.floor((centerPoint.x - width / 2) / tileSize) - 1;
		const lastX = Math.floor((centerPoint.x + width / 2) / tileSize) + 1;
		const firstY = Math.floor((centerPoint.y - height / 2) / tileSize) - 1;
		const lastY = Math.floor((centerPoint.y + height / 2) / tileSize) + 1;
		const tileCount = 2 ** state.zoom;
		const tileNodes = [];

		for (let tileY = firstY; tileY <= lastY; tileY += 1) {
			if (tileY < 0 || tileY >= tileCount) continue;
			for (let tileX = firstX; tileX <= lastX; tileX += 1) {
				const wrappedX = ((tileX % tileCount) + tileCount) % tileCount;
				const image = element("img", "destination-map-tile");
				image.alt = "";
				image.draggable = false;
				image.decoding = "async";
				image.style.left = `${tileX * tileSize - centerPoint.x + width / 2}px`;
				image.style.top = `${tileY * tileSize - centerPoint.y + height / 2}px`;
				image.addEventListener("error", () => {
					if (hasTileError) return;
					hasTileError = true;
					updateMapStatus(pointDestinations);
				}, { once: true });
				image.src = `https://tile.openstreetmap.org/${state.zoom}/${wrappedX}/${tileY}.png`;
				tileNodes.push(image);
			}
		}
		tiles.replaceChildren(...tileNodes);

		const markerNodes = pointDestinations.map((destination, index) => {
			const [latitude, longitude] = destination.coordinates;
			const point = project(latitude, longitude, state.zoom);
			const marker = element("button", "destination-map-marker", String(index + 1));
			marker.type = "button";
			marker.style.left = `${point.x - centerPoint.x + width / 2}px`;
			marker.style.top = `${point.y - centerPoint.y + height / 2}px`;
			marker.setAttribute("aria-label", `${destination.name} auf der Karte anzeigen`);
			marker.setAttribute("aria-pressed", String(destination.id === map.dataset.selectedDestination));
			marker.addEventListener("click", () => {
				map.dataset.selectedDestination = destination.id;
				const popup = page.querySelector("[data-destination-map-popup]");
				const popupTitle = page.querySelector("[data-destination-popup-title]");
				const popupCategory = page.querySelector("[data-destination-popup-category]");
				const popupText = page.querySelector("[data-destination-popup-text]");
				const popupDetails = page.querySelector("[data-destination-popup-details]");
				if (!popup || !popupTitle || !popupCategory || !popupText || !popupDetails) return;
				popupTitle.textContent = destination.name;
				popupCategory.textContent = destination.category;
				popupText.textContent = destination.text;
				popupDetails.onclick = () => openDestinationDetails(destination, marker);
				popup.hidden = false;
				for (const node of markers.querySelectorAll(".destination-map-marker")) {
					node.setAttribute("aria-pressed", String(node === marker));
				}
			});
			return marker;
		});
		markers.replaceChildren(...markerNodes);
		const selectedDestination = destinations.find((destination) => destination.id === map.dataset.selectedDestination);
		if (!selectedDestination || !pointDestinations.includes(selectedDestination)) {
			delete map.dataset.selectedDestination;
			const popup = page.querySelector("[data-destination-map-popup]");
			if (popup) popup.hidden = true;
		}
		updateMapStatus(pointDestinations);
	};

	const setZoom = (change) => {
		state.zoom = Math.max(8, Math.min(17, state.zoom + change));
		state.userChangedView = true;
		renderMap();
	};

	const closeMapDialog = () => {
		if (!mapDialog.open) return;
		mapDialog.close();
		expandMap.setAttribute("aria-expanded", "false");
		expandMap.setAttribute("aria-label", "Karte vergrößern");
	};
	expandMap.addEventListener("click", () => {
		if (mapDialog.open) {
			closeMapDialog();
			return;
		}
		mapDialogSlot.append(mapFrame);
		mapDialog.showModal();
		expandMap.setAttribute("aria-expanded", "true");
		expandMap.setAttribute("aria-label", "Karte verkleinern");
		closeMap.focus();
		requestAnimationFrame(renderMap);
	});
	closeMap.addEventListener("click", closeMapDialog);
	mapDialog.addEventListener("close", () => {
		returnSlot.append(mapFrame);
		expandMap.setAttribute("aria-expanded", "false");
		expandMap.setAttribute("aria-label", "Karte vergrößern");
		expandMap.focus();
		requestAnimationFrame(renderMap);
	});
	mapDialog.addEventListener("click", (event) => {
		if (event.target === mapDialog) closeMapDialog();
	});
	detailDialog.querySelector("[data-destination-detail-close]")?.addEventListener("click", () => detailDialog.close());
	detailDialog.addEventListener("click", (event) => {
		if (event.target === detailDialog) detailDialog.close();
	});
	detailDialog.addEventListener("close", () => lastDetailTrigger?.focus());

	for (const button of page.querySelectorAll("[data-destination-map-zoom]")) {
		button.addEventListener("click", () => setZoom(button.dataset.destinationMapZoom === "in" ? 1 : -1));
	}
	page.querySelector("[data-destination-map-reset]")?.addEventListener("click", () => {
		state.userChangedView = false;
		renderMap();
	});
	page.querySelector("[data-destination-popup-close]")?.addEventListener("click", () => {
		const popup = page.querySelector("[data-destination-map-popup]");
		if (popup) popup.hidden = true;
	});
	map.addEventListener("keydown", (event) => {
		if (event.target !== map) return;
		if (event.key === "+" || event.key === "=") setZoom(1);
		else if (event.key === "-") setZoom(-1);
		else if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) {
			event.preventDefault();
			const centerPoint = project(state.center.latitude, state.center.longitude, state.zoom);
			const offset = 80;
			const x = centerPoint.x + (event.key === "ArrowLeft" ? -offset : event.key === "ArrowRight" ? offset : 0);
			const y = centerPoint.y + (event.key === "ArrowUp" ? -offset : event.key === "ArrowDown" ? offset : 0);
			state.center = unproject(x, y, state.zoom);
			state.userChangedView = true;
			renderMap();
		}
	});
	map.addEventListener("pointerdown", (event) => {
		if (event.button !== 0 || event.target.closest("button, a")) return;
		drag = {
			pointerId: event.pointerId,
			x: event.clientX,
			y: event.clientY,
			centerPoint: project(state.center.latitude, state.center.longitude, state.zoom),
			moved: false
		};
		map.setPointerCapture(event.pointerId);
	});
	map.addEventListener("pointermove", (event) => {
		if (!drag || drag.pointerId !== event.pointerId) return;
		const deltaX = event.clientX - drag.x;
		const deltaY = event.clientY - drag.y;
		if (Math.hypot(deltaX, deltaY) > 3) drag.moved = true;
		if (drag.moved) {
			map.classList.add("is-dragging");
			page.querySelector("[data-destination-map-world]").style.transform = `translate3d(${deltaX}px, ${deltaY}px, 0)`;
		}
	});
	const finishDrag = (event) => {
		if (!drag || drag.pointerId !== event.pointerId) return;
		if (drag.moved) {
			state.center = unproject(
				drag.centerPoint.x - (event.clientX - drag.x),
				drag.centerPoint.y - (event.clientY - drag.y),
				state.zoom
			);
			state.userChangedView = true;
		}
		drag = null;
		map.classList.remove("is-dragging");
		renderMap();
	};
	map.addEventListener("pointerup", finishDrag);
	map.addEventListener("pointercancel", finishDrag);
	map.addEventListener("dblclick", (event) => {
		if (event.target.closest("button, a")) return;
		event.preventDefault();
		setZoom(1);
	});
	if ("ResizeObserver" in window) {
		new ResizeObserver(renderMap).observe(map);
	} else {
		window.addEventListener("resize", renderMap);
	}

	for (const filter of filterButtons) {
		filter.addEventListener("click", () => {
			selectedCategory = filter.dataset.destinationFilter || "Alle";
			for (const button of filterButtons) {
				button.setAttribute("aria-pressed", String(button === filter));
			}
			renderCards();
			renderMap();
		});
	}

	const loadDestinations = async () => {
		try {
			const response = await fetch("data/koenigsforst.json", { cache: "no-cache" });
			if (!response.ok) throw new Error(`Ausflugsziele konnten nicht geladen werden: HTTP ${response.status}`);
			const data = await response.json();
			if (!Array.isArray(data.destinations) || data.destinations.length === 0 || !Array.isArray(data.featured)) {
				throw new Error("Die Ausflugsziele fehlen oder sind ungültig.");
			}
			const featuredById = new Map(data.featured.map((item) => [item.id, item]));
			destinations = data.destinations.map((destination) => {
				if (!destination.id || !destination.name || !destination.category || !destination.text) {
					throw new Error(`Das Ausflugsziel "${destination.name || "unbekannt"}" ist unvollständig.`);
				}
				const featured = featuredById.get(destination.featuredId || destination.id);
				return {
					...destination,
					image: featured?.image || destination.image || "",
					imageAlt: featured?.imageAlt || destination.imageAlt || ""
				};
			});
			const requestedCategory = new URLSearchParams(window.location.search).get("kategorie");
			const requestedFilter = filterButtons.find((button) => button.dataset.destinationFilter === requestedCategory);
			if (requestedFilter) {
				selectedCategory = requestedFilter.dataset.destinationFilter;
				for (const button of filterButtons) {
					button.setAttribute("aria-pressed", String(button === requestedFilter));
				}
			}
			renderCards();
			renderMap();
			errorMessage.hidden = true;
		} catch (error) {
			console.error(error);
			errorMessage.hidden = false;
			resultCount.textContent = "Die Ausflugsziele konnten nicht geladen werden.";
		}
	};
	loadDestinations();
}

function initializeFoundSearch() {
	const form = document.querySelector("[data-found-search]");
	const input = form?.querySelector("[data-found-input]");
	const items = [...document.querySelectorAll("[data-found-item]")];
	const empty = document.querySelector("[data-found-empty]");
	const status = document.querySelector("[data-found-status]");
	if (!form || !input || !items.length || !empty || !status) return;

	form.addEventListener("submit", (event) => {
		event.preventDefault();
		const term = input.value.trim().toLocaleLowerCase("de");
		let count = 0;
		for (const item of items) {
			const matches = item.textContent.toLocaleLowerCase("de").includes(term);
			item.hidden = !matches;
			if (matches) count += 1;
		}
		empty.hidden = count > 0;
		status.textContent = count === 1 ? "1 Fundstück angezeigt." : `${count} Fundstücke angezeigt.`;
	});
}

function initializeFooterFilters() {
	document.querySelector(".site-footer")?.addEventListener("click", (event) => {
		const link = event.target.closest("a");
		if (!link) return;
		const target = new URL(link.href);
		if (target.origin !== location.origin || target.pathname !== location.pathname || target.search !== location.search) return;

		const activityCategory = target.searchParams.get("thema");
		const select = document.querySelector("[data-activity-category]");
		if (activityCategory && select && [...select.options].some((option) => option.value === activityCategory)) {
			select.form?.reset();
			select.value = activityCategory;
			select.dispatchEvent(new Event("change", { bubbles: true }));
		}

		const destinationCategory = target.searchParams.get("kategorie");
		const filter = [...document.querySelectorAll("[data-destination-filter]")]
			.find((button) => button.dataset.destinationFilter === destinationCategory);
		filter?.click();
	});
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

function createRouteCard(item, groupName, source, sourceUrl, downloadNote, imageUrl, order) {
	if (!item.name || !item.start || !item.distance || !item.duration || !item.difficulty) {
		throw new Error(`Die Route "${item.name || "unbekannt"}" ist unvollständig.`);
	}
	if (!imageUrl) throw new Error(`Für die Route "${item.name}" fehlt ein Bild.`);

	const card = element("article", "route-slide");
	card.setAttribute("role", "listitem");
	card.dataset.order = String(order);
	card.dataset.distance = String(getDistanceValue(item.distance));
	card.dataset.duration = String(getDurationValue(item.duration));
	card.dataset.difficulty = String(getDifficultyValue(item.difficulty));

	const titleId = `route-titel-${order}`;
	card.setAttribute("aria-labelledby", titleId);
	const image = element("img", "route-slide-image");
	image.src = imageUrl;
	image.alt = "";
	image.loading = "lazy";
	image.decoding = "async";

	const copy = element("div", "route-slide-copy");
	const heading = element("h4", "route-slide-title", item.name);
	heading.id = titleId;
	copy.append(element("p", "eyebrow route-slide-group", groupName), heading);

	const metadata = element("dl", "route-card-meta");
	for (const [label, value] of [
		["Strecke", item.distance],
		["Dauer", item.duration],
		["Anspruch", item.difficulty]
	]) {
		const pair = element("div");
		pair.append(element("dt", "visually-hidden", label), element("dd", "", value));
		metadata.append(pair);
	}
	copy.append(metadata);

	const start = element("p", "route-card-start");
	start.append(element("strong", "", "Start: "), document.createTextNode(item.start));
	copy.append(start);

	if (item.note) copy.append(element("p", "route-card-note", item.note));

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
	copy.append(sourceLine);

	if (item.downloadUrl) {
		const downloadLink = element("a", "route-download", "Strecke runterladen");
		downloadLink.href = item.downloadUrl;
		downloadLink.target = "_blank";
		downloadLink.rel = "noopener noreferrer";
		copy.append(downloadLink);
		if (downloadNote) copy.append(element("p", "route-download-note", downloadNote));
	} else {
		const unavailableNote = element("p", "route-download-note", "Für diese Route ist derzeit keine GPX-Datei bestätigt.");
		const unavailableButton = element("button", "route-download", "Strecke runterladen");
		unavailableButton.type = "button";
		unavailableButton.disabled = true;
		copy.append(unavailableButton, unavailableNote);
	}

	card.append(image, copy);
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
	const walkingPhotos = [
		"assets/Bilder/Pfad-schild.jpg",
		"assets/Bilder/See.JPG",
		"assets/Bilder/weg-web.jpg",
		"assets/Bilder/Wildgehege.jpg",
		"assets/Bilder/Weg-2-web.jpg",
		"assets/Bilder/Wald-licht-2-web.jpg",
		"assets/Bilder/Bach-winter-web.jpg",
		"assets/Bilder/Wald-5-web.jpg",
		"assets/Bilder/Wald-9.jpg",
		"assets/Bilder/Wald-6-web.jpg"
	];
	let walkingPhotoIndex = 0;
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
			initializeMapLayers(data.routes);

			const routeCards = new Map(sections.map((section) => [
				section.dataset.routeType,
				{ section, cards: [] }
			]));
			let order = 0;
			for (const group of data.routes) {
				const type = groupsByType[group.group];
				const target = routeCards.get(type);
				if (!target || !Array.isArray(group.items)) {
					throw new Error(`Die Routengruppe "${group.group || "unbekannt"}" ist ungültig.`);
				}
				for (const item of group.items) {
					const defaultImage = type === "walking"
						? walkingPhotos[walkingPhotoIndex++ % walkingPhotos.length]
						: target.section.dataset.routeImage;
					const imageUrl = item.image || defaultImage;
					target.cards.push(createRouteCard(
						item,
						group.group,
						item.source || group.source,
						item.sourceUrl || group.sourceUrl,
						item.downloadNote || group.downloadNote,
						imageUrl,
						order
					));
					order += 1;
				}
			}

			for (const { section, cards } of routeCards.values()) {
				const track = section.querySelector("[data-route-track]");
				const status = section.querySelector("[data-route-status]");
				if (!track || !status) throw new Error("Ein Routenelement auf der Seite fehlt.");
				track.setAttribute("role", "list");
				track.setAttribute("aria-label", `Routen: ${section.querySelector("h2")?.textContent || ""}`);
				track.replaceChildren(...cards);
				status.hidden = true;

				const sortControl = section.querySelector("[data-route-sort]");
				sortControl?.addEventListener("change", () => {
					sortCards(track, sortControl.value);
					track.scrollTo({ left: 0, behavior: "auto" });
					for (const refreshControls of carouselControlRefreshers) refreshControls();
				});
			}
			for (const refreshControls of carouselControlRefreshers) refreshControls();
		} catch (error) {
			showError(error);
		}
	};

	loadRoutes();
}

function initializeMapLayers(routes) {
	const map = document.querySelector("[data-route-map]");
	const world = map?.querySelector("[data-map-world]");
	const tiles = map?.querySelector("[data-map-tiles]");
	const svg = map?.querySelector("[data-map-lines]");
	const layers = [...document.querySelectorAll("[data-map-layer]")];
	const status = document.querySelector("[data-map-status]");
	if (!map || !world || !tiles || !svg || !layers.length || !status) return;

	const groupTypes = {
		"Markierte Rundwanderwege": "walking",
		"Längere Wandertouren": "walking",
		Radfahren: "cycling",
		Reitwege: "horse"
	};
	const names = {
		walking: "Wandern",
		cycling: "Radfahren",
		horse: "Reiten"
	};
	const colors = {
		walking: "#e83e8c",
		cycling: "#ffec00",
		horse: "#2475d0"
	};
	const tracks = [];
	const missingTracks = { walking: 0, cycling: 0, horse: 0 };

	for (const group of routes) {
		const type = groupTypes[group.group];
		if (!type || !Array.isArray(group.items)) {
			throw new Error(`Die Routengruppe "${group.group || "unbekannt"}" ist ungültig.`);
		}
		for (const item of group.items) {
			if (!item.mapGeometry) {
				missingTracks[type] += 1;
				continue;
			}
			if (
				!Array.isArray(item.mapGeometry)
				|| item.mapGeometry.length < 2
				|| item.mapGeometry.some((point) => (
					!Array.isArray(point)
					|| point.length !== 2
					|| !Number.isFinite(point[0])
					|| !Number.isFinite(point[1])
				))
			) {
				throw new Error(`Der Kartenverlauf für "${item.name || "unbekannt"}" ist ungültig.`);
			}
			tracks.push({ type, name: item.name, points: item.mapGeometry });
		}
	}

	if (!tracks.length) throw new Error("Für die Karte sind keine bestätigten Routenverläufe vorhanden.");

	const tileSize = 256;
	const project = (latitude, longitude, zoom) => {
		const scale = tileSize * 2 ** zoom;
		const boundedLatitude = Math.max(-85.05112878, Math.min(85.05112878, latitude));
		const radians = boundedLatitude * Math.PI / 180;
		return {
			x: (longitude + 180) / 360 * scale,
			y: (1 - Math.asinh(Math.tan(radians)) / Math.PI) / 2 * scale
		};
	};
	const unproject = (x, y, zoom) => {
		const scale = tileSize * 2 ** zoom;
		const longitude = x / scale * 360 - 180;
		const latitude = Math.atan(Math.sinh(Math.PI * (1 - 2 * y / scale))) * 180 / Math.PI;
		return { latitude, longitude };
	};
	const state = {
		center: { latitude: 50.928, longitude: 7.145 },
		zoom: 12,
		userChangedView: false
	};
	let hasTileError = false;
	let drag = null;

	const getFitView = (width, height) => {
		const points = tracks.flatMap((track) => track.points);
		for (let zoom = 17; zoom >= 8; zoom -= 1) {
			const projected = points.map(([latitude, longitude]) => project(latitude, longitude, zoom));
			const minX = Math.min(...projected.map((point) => point.x));
			const maxX = Math.max(...projected.map((point) => point.x));
			const minY = Math.min(...projected.map((point) => point.y));
			const maxY = Math.max(...projected.map((point) => point.y));
			if (maxX - minX <= width - 72 && maxY - minY <= height - 72) {
				return {
					zoom,
					center: unproject((minX + maxX) / 2, (minY + maxY) / 2, zoom)
				};
			}
		}
		return { zoom: 8, center: { latitude: 50.928, longitude: 7.145 } };
	};

	const updateStatus = () => {
		const activeTypes = layers
			.filter((layer) => layer.getAttribute("aria-pressed") === "true")
			.map((layer) => names[layer.dataset.mapLayer]);
		const visibleCount = tracks.filter((track) => (
			layers.some((layer) => (
				layer.dataset.mapLayer === track.type
				&& layer.getAttribute("aria-pressed") === "true"
			))
		)).length;
		const details = [];
		if (missingTracks.walking) details.push(`${missingTracks.walking} Wanderrouten sind nicht eingezeichnet`);
		if (missingTracks.cycling) details.push(`${missingTracks.cycling} Radrouten sind nicht eingezeichnet`);
		if (missingTracks.horse) details.push("Reitwege sind nicht eingezeichnet");
		if (hasTileError) details.push("Die OpenStreetMap-Kartengrundlage konnte nicht vollständig geladen werden");
		status.textContent = `${visibleCount} Routenlinien sichtbar${activeTypes.length ? ` (${activeTypes.join(", ")})` : ""}.${details.length ? ` ${details.join("; ")}.` : ""}`;
	};

	const drawTracks = (width, height, centerPoint) => {
		const groups = new Map();
		for (const type of Object.keys(names)) {
			const group = document.createElementNS("http://www.w3.org/2000/svg", "g");
			group.dataset.routeMapCategory = type;
			group.setAttribute("fill", "none");
			const enabled = layers.some((layer) => (
				layer.dataset.mapLayer === type
				&& layer.getAttribute("aria-pressed") === "true"
			));
			group.setAttribute("display", enabled ? "inline" : "none");
			groups.set(type, group);
		}

		for (const track of tracks) {
			const pathData = track.points.map(([latitude, longitude], index) => {
				const point = project(latitude, longitude, state.zoom);
				const x = (point.x - centerPoint.x + width / 2).toFixed(1);
				const y = (point.y - centerPoint.y + height / 2).toFixed(1);
				return `${index === 0 ? "M" : "L"}${x} ${y}`;
			}).join(" ");
			const group = groups.get(track.type);
			const outline = document.createElementNS("http://www.w3.org/2000/svg", "path");
			outline.setAttribute("d", pathData);
			outline.setAttribute("class", "route-map-track-outline");
			const line = document.createElementNS("http://www.w3.org/2000/svg", "path");
			line.setAttribute("d", pathData);
			line.setAttribute("class", `route-map-track route-map-track-${track.type}`);
			line.setAttribute("aria-label", track.name);
			line.setAttribute("stroke", colors[track.type]);
			const title = document.createElementNS("http://www.w3.org/2000/svg", "title");
			title.textContent = track.name;
			line.append(title);
			group.append(outline, line);
		}

		svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
		svg.replaceChildren(...groups.values());
	};

	const render = () => {
		const width = map.clientWidth;
		const height = map.clientHeight;
		if (!width || !height) return;
		if (!state.userChangedView) {
			Object.assign(state, getFitView(width, height));
		}

		const centerPoint = project(state.center.latitude, state.center.longitude, state.zoom);
		const firstX = Math.floor((centerPoint.x - width / 2) / tileSize) - 1;
		const lastX = Math.floor((centerPoint.x + width / 2) / tileSize) + 1;
		const firstY = Math.floor((centerPoint.y - height / 2) / tileSize) - 1;
		const lastY = Math.floor((centerPoint.y + height / 2) / tileSize) + 1;
		const tileCount = 2 ** state.zoom;
		const tileNodes = [];

		for (let tileY = firstY; tileY <= lastY; tileY += 1) {
			if (tileY < 0 || tileY >= tileCount) continue;
			for (let tileX = firstX; tileX <= lastX; tileX += 1) {
				const wrappedX = ((tileX % tileCount) + tileCount) % tileCount;
				const image = element("img", "route-map-tile");
				image.alt = "";
				image.draggable = false;
				image.decoding = "async";
				image.style.left = `${tileX * tileSize - centerPoint.x + width / 2}px`;
				image.style.top = `${tileY * tileSize - centerPoint.y + height / 2}px`;
				image.addEventListener("error", () => {
					if (hasTileError) return;
					hasTileError = true;
					updateStatus();
				}, { once: true });
				image.src = `https://tile.openstreetmap.org/${state.zoom}/${wrappedX}/${tileY}.png`;
				tileNodes.push(image);
			}
		}

		tiles.replaceChildren(...tileNodes);
		world.style.width = `${width}px`;
		world.style.height = `${height}px`;
		world.style.transform = "";
		drawTracks(width, height, centerPoint);
	};

	const setZoom = (change) => {
		state.zoom = Math.max(8, Math.min(17, state.zoom + change));
		state.userChangedView = true;
		render();
	};

	for (const layer of layers) {
		const available = tracks.some((track) => track.type === layer.dataset.mapLayer);
		layer.disabled = !available;
		layer.setAttribute("aria-pressed", String(available));
		if (!available) {
			layer.setAttribute("aria-label", `${names[layer.dataset.mapLayer]}: kein verifizierter Routenverlauf verfügbar`);
		}
		layer.addEventListener("click", () => {
			const pressed = layer.getAttribute("aria-pressed") === "true";
			layer.setAttribute("aria-pressed", String(!pressed));
			const group = svg.querySelector(`[data-route-map-category="${layer.dataset.mapLayer}"]`);
			group?.setAttribute("display", pressed ? "none" : "inline");
			updateStatus();
		});
	}

	map.querySelectorAll("[data-map-zoom]").forEach((button) => {
		button.addEventListener("click", () => setZoom(button.dataset.mapZoom === "in" ? 1 : -1));
	});
	map.querySelector("[data-map-reset]")?.addEventListener("click", () => {
		state.userChangedView = false;
		render();
	});
	map.addEventListener("keydown", (event) => {
		if (event.target !== map) return;
		if (event.key === "+" || event.key === "=") setZoom(1);
		else if (event.key === "-") setZoom(-1);
		else if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) {
			event.preventDefault();
			const centerPoint = project(state.center.latitude, state.center.longitude, state.zoom);
			const offset = 80;
			const x = centerPoint.x + (event.key === "ArrowLeft" ? -offset : event.key === "ArrowRight" ? offset : 0);
			const y = centerPoint.y + (event.key === "ArrowUp" ? -offset : event.key === "ArrowDown" ? offset : 0);
			state.center = unproject(x, y, state.zoom);
			state.userChangedView = true;
			render();
		}
	});

	map.addEventListener("pointerdown", (event) => {
		if (event.button !== 0 || event.target.closest("button, a")) return;
		drag = {
			pointerId: event.pointerId,
			x: event.clientX,
			y: event.clientY,
			centerPoint: project(state.center.latitude, state.center.longitude, state.zoom),
			moved: false
		};
		map.setPointerCapture(event.pointerId);
	});
	map.addEventListener("pointermove", (event) => {
		if (!drag || drag.pointerId !== event.pointerId) return;
		const deltaX = event.clientX - drag.x;
		const deltaY = event.clientY - drag.y;
		if (Math.hypot(deltaX, deltaY) > 3) drag.moved = true;
		if (drag.moved) {
			world.style.transform = `translate3d(${deltaX}px, ${deltaY}px, 0)`;
			map.classList.add("is-dragging");
		}
	});
	const finishDrag = (event) => {
		if (!drag || drag.pointerId !== event.pointerId) return;
		if (drag.moved) {
			state.center = unproject(
				drag.centerPoint.x - (event.clientX - drag.x),
				drag.centerPoint.y - (event.clientY - drag.y),
				state.zoom
			);
			state.userChangedView = true;
		}
		drag = null;
		map.classList.remove("is-dragging");
		render();
	};
	map.addEventListener("pointerup", finishDrag);
	map.addEventListener("pointercancel", finishDrag);
	map.addEventListener("dblclick", (event) => {
		if (event.target.closest("button, a")) return;
		event.preventDefault();
		setZoom(1);
	});

	if ("ResizeObserver" in window) {
		new ResizeObserver(render).observe(map);
	} else {
		window.addEventListener("resize", render);
	}

	render();
	updateStatus();
}

initializeCounters();
initializeNoticePanel();
initializeMobileMenu();
initializeLanguageToggle();
loadHomeEvents();
initializeActivitiesPage();
initializeAttractionsPage();
initializeFoundSearch();
initializeFooterFilters();
initializeImageCarousel();
initializeCarousels();
loadFeatured();
initializeRouteDirectory();
initializeScrollToTop();
