const DEFAULT_API_URL = 'https://jsonplaceholder.typicode.com/users';
const REQUEST_TIMEOUT_MS = 10000;

/**
 * Cria o estado visual de carregamento com spinner acessível.
 * @returns {HTMLElement}
 */
function createLoadingElement() {
  const wrapper = document.createElement('div');
  wrapper.className = 'clientes-estado';

  const spinner = document.createElement('progress');
  spinner.className = 'loading-spinner';
  spinner.setAttribute('aria-label', 'Buscando clientes');

  const label = document.createElement('p');
  label.textContent = 'Buscando clientes...';

  wrapper.append(spinner, label);
  return wrapper;
}

/**
 * Cria o estado amigável de erro com botão para tentar novamente.
 * @param {() => void} onRetry
 * @returns {HTMLElement}
 */
function createErrorElement(onRetry) {
  const wrapper = document.createElement('div');
  wrapper.className = 'clientes-estado clientes-erro';
  wrapper.setAttribute('role', 'alert');

  const message = document.createElement('p');
  message.textContent =
    'Não foi possível carregar a lista de clientes no momento. Verifique sua conexão com a internet e tente novamente.';

  const retryButton = document.createElement('button');
  retryButton.type = 'button';
  retryButton.className = 'btn-retry';
  retryButton.textContent = 'Tentar novamente';
  retryButton.addEventListener('click', onRetry);

  wrapper.append(message, retryButton);
  return wrapper;
}

/**
 * Cria a grade acessível de cards dos clientes retornados pela API.
 * @param {Array<{ name?: string, company?: { name?: string } }>} users
 * @returns {HTMLUListElement}
 */
function createClientsListElement(users) {
  const list = document.createElement('ul');
  list.className = 'clientes-lista';
  list.setAttribute('role', 'list');

  for (const user of users) {
    const item = document.createElement('li');
    item.className = 'cliente-card';

    const nameEl = document.createElement('p');
    nameEl.className = 'cliente-nome';
    nameEl.textContent = user.name || 'Cliente verificado';

    const companyEl = document.createElement('p');
    companyEl.className = 'cliente-empresa';
    companyEl.textContent = user.company?.name || 'Empresa parceira';

    item.append(nameEl, companyEl);
    list.append(item);
  }

  return list;
}

/**
 * Busca os dados dos usuários na API externa com tratamento de timeout.
 * @param {string} apiUrl
 * @returns {Promise<Array>}
 */
async function fetchClients(apiUrl) {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(apiUrl, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`Falha na requisição: HTTP ${response.status}`);
    }

    const data = await response.json();
    if (!Array.isArray(data) || data.length === 0) {
      throw new Error('Nenhum cliente retornado pela API.');
    }

    return data;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

/**
 * Inicializa a seção "Quem já confia em nós" carregando dados da API pública.
 * @param {Object} options
 * @param {string} [options.containerSelector='#clientes-conteudo']
 * @param {string} [options.apiUrl]
 * @param {number} [options.limit=6]
 */
export function initClientsSection({
  containerSelector = '#clientes-conteudo',
  apiUrl = DEFAULT_API_URL,
  limit = 6,
} = {}) {
  const container = document.querySelector(containerSelector);
  if (!container) {
    return;
  }

  const loadClients = async () => {
    container.replaceChildren(createLoadingElement());

    try {
      const users = await fetchClients(apiUrl);
      const selectedUsers = users.slice(0, limit);
      container.replaceChildren(createClientsListElement(selectedUsers));
    } catch {
      container.replaceChildren(createErrorElement(loadClients));
    }
  };

  loadClients();
}
