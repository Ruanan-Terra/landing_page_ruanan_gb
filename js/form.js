/**
 * Simula uma requisição assíncrona de envio de formulário.
 * @param {number} delayMs - Tempo de espera simulado em milissegundos.
 * @returns {Promise<void>}
 */
function simulateSubmission(delayMs) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, delayMs);
  });
}

/**
 * Inicializa o comportamento do formulário de inscrição com prevenção de envios duplos.
 * @param {Object} options
 * @param {string} [options.formSelector='#form-inscricao']
 * @param {string} [options.buttonSelector='#btn-enviar']
 * @param {string} [options.statusSelector='#form-status']
 * @param {number} [options.delayMs=1500]
 */
export function initRegistrationForm({
  formSelector = '#form-inscricao',
  buttonSelector = '#btn-enviar',
  statusSelector = '#form-status',
  delayMs = 1500,
} = {}) {
  const form = document.querySelector(formSelector);
  const submitButton = document.querySelector(buttonSelector);
  const statusBox = document.querySelector(statusSelector);

  if (!form || !submitButton || !statusBox) {
    return;
  }

  const defaultButtonText = submitButton.textContent.trim();
  let isSubmitting = false;

  const hideStatus = () => {
    statusBox.hidden = true;
    statusBox.textContent = '';
  };

  form.addEventListener('input', () => {
    if (!isSubmitting && !statusBox.hidden) {
      hideStatus();
    }
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    isSubmitting = true;
    hideStatus();
    submitButton.disabled = true;
    submitButton.textContent = 'Aguarde...';

    const formData = new FormData(form);
    const subscriberName = String(formData.get('nome') || '').trim();

    try {
      await simulateSubmission(delayMs);

      form.reset();
      statusBox.textContent = subscriberName
        ? `Inscrição recebida, ${subscriberName}! Em breve enviaremos os detalhes para o seu e-mail.`
        : 'Inscrição recebida com sucesso! Em breve enviaremos os detalhes para o seu e-mail.';
      statusBox.hidden = false;
    } finally {
      isSubmitting = false;
      submitButton.disabled = false;
      submitButton.textContent = defaultButtonText;
    }
  });
}
