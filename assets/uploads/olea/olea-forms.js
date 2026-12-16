/* OLEA DJERBA – contact forms.
 * Same pattern as the Sicca Verde site: Web3Forms (https://web3forms.com), posted with fetch.
 * WEB3FORMS_KEY is OLEA DJERBA's own key: it decides which inbox receives the messages and is made
 * to be public. If it is ever emptied, the form opens the visitor's e-mail app instead, with the
 * message already written, addressed to MAIL_TO.
 */
(function () {
	'use strict';

	var WEB3FORMS_KEY = '2fddc189-bc48-471d-82d0-0120ffe3a2c8';
	var MAIL_TO = 'contact@olea-djerba.com';

	var TEXT = {
		en: {
			sending: 'Sending…',
			sent: 'Thank you, your message has been sent. We will reply soon.',
			error: 'Sorry, the message could not be sent. Please write to us at ' + MAIL_TO + '.',
			mail: 'Your e-mail app is opening with your message. Just press send.',
			missing: 'Please fill in your name, a valid e-mail, your phone number and your message.',
			subject: 'Message from the OLEA DJERBA website'
		},
		fr: {
			sending: 'Envoi en cours…',
			sent: 'Merci, votre message a bien été envoyé. Nous vous répondrons rapidement.',
			error: "Désolé, le message n'a pas pu être envoyé. Écrivez-nous à " + MAIL_TO + '.',
			mail: "Votre messagerie s'ouvre avec votre message. Il ne reste plus qu'à l'envoyer.",
			missing: 'Merci de renseigner votre nom, un e-mail valide, votre numéro de téléphone et votre message.',
			subject: 'Message depuis le site OLEA DJERBA'
		}
	};

	// ?product= values sent by the Order buttons (see PRODUCT_KEYS in tools/olea_lib.py)
	var PRODUCTS = { '250ml': '250 ml', '500ml': '500 ml', duo: '250 ml + 500 ml' };
	var ORDER = {
		en: ['I would like to order: OLEA DJERBA ', 'Quantity: '],
		fr: ['Je souhaite commander : OLEA DJERBA ', 'Quantité : ']
	};

	function lang(form) {
		return (form.getAttribute('data-lang') || document.documentElement.lang || 'en').slice(0, 2) === 'fr' ? 'fr' : 'en';
	}

	function note(form, msg, state) {
		var el = form.querySelector('.olea-form-note');
		if (!el) return;
		el.textContent = msg;
		el.setAttribute('data-state', state || '');
	}

	function fields(form) {
		var data = {};
		Array.prototype.forEach.call(form.elements, function (el) {
			if (!el.name || el.name === 'botcheck' || el.type === 'submit') return;
			var label = el.getAttribute('data-label') || el.name;
			var value = (el.value || '').trim();
			if (value) data[label] = value;                          // optional fields left empty are not sent
		});
		return data;
	}

	function prefill(form) {
		var params = new URLSearchParams(window.location.search);
		var topic = params.get('subject');
		var select = form.querySelector('select[name="topic"]');
		if (topic && select) {
			Array.prototype.forEach.call(select.options, function (o) {
				if (o.value === topic) select.value = topic;
			});
		}
		var product = params.get('product');
		var message = form.querySelector('[name="message"]');
		if (message && !message.value && Object.prototype.hasOwnProperty.call(PRODUCTS, product)) {
			var text = ORDER[lang(form)];
			var qty = parseInt(params.get('qty'), 10);
			message.value = text[0] + PRODUCTS[product] + '\n' + text[1] + (qty > 0 && qty < 1000 ? qty : '');
		}
	}

	function submit(e) {
		e.preventDefault();
		var form = e.currentTarget;
		var t = TEXT[lang(form)];
		if (form.botcheck && form.botcheck.checked) return;          // honeypot: bots tick it

		var name = form.querySelector('[name="name"]');
		var email = form.querySelector('[name="email"]');
		var phone = form.querySelector('[name="phone"]');
		var message = form.querySelector('[name="message"]');
		var digits = phone.value.replace(/\D/g, '').length;          // any format, 8 to 15 digits
		if (digits < 8 || digits > 15 || !name.value.trim() || !email.value.trim() || !message.value.trim() || !email.checkValidity()) {
			note(form, t.missing, 'error');
			return;
		}

		var data = fields(form);
		var topic = form.querySelector('[name="topic"]');
		var subject = 'OLEA DJERBA – ' + (topic && topic.value ? topic.options[topic.selectedIndex].text : t.subject);

		if (!WEB3FORMS_KEY) {
			var body = Object.keys(data).map(function (k) { return k + ': ' + data[k]; }).join('\n');
			window.location.href = 'mailto:' + MAIL_TO + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
			note(form, t.mail, 'ok');
			return;
		}

		var button = form.querySelector('[type="submit"]');
		if (button) button.disabled = true;
		note(form, t.sending, 'busy');
		if (topic) delete data[topic.getAttribute('data-label')];      // already in the e-mail subject
		data.access_key = WEB3FORMS_KEY;
		data.subject = subject;
		data.from_name = 'OLEA DJERBA website';
		data.replyto = email.value.trim();

		fetch('https://api.web3forms.com/submit', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
			body: JSON.stringify(data)
		})
			.then(function (r) { return r.json(); })
			.then(function (res) {
				if (!res.success) throw new Error(res.message || 'failed');
				form.reset();
				note(form, t.sent, 'ok');
			})
			.catch(function () { note(form, t.error, 'error'); })
			.then(function () { if (button) button.disabled = false; });
	}

	function init() {
		Array.prototype.forEach.call(document.querySelectorAll('form[data-olea-form]'), function (form) {
			prefill(form);
			form.addEventListener('submit', submit);
		});
	}

	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
	else init();
})();
