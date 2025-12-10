var componenteEditorRendimentos = function() {

  // Template da página de rendimentos
  const template = `
    <div class="container mt-4">
      <h2 class="mb-4">Outros rendimentos</h2>

      <div class="card mb-4">
        <div class="card-header">
          Criar ou editar outros rendimentos
        </div>

        <div class="card-body">
          <form id="rendimentoForm" class="row g-3">
              <div class="col-md-3">
                  <label class="form-label">Nome</label>
                  <input id="nome" type="text" class="form-control" required>
              </div>

              <div class="col-md-5">
                  <label class="form-label">Tipo de rendimento</label>
                  <select id="tipo" class="form-select" required>
                      <option value="alg">Aluguel</option>
                      <option value="lca">LCA/LCI</option>
                      <option value="cra">CRA/CRI</option>
                      <option value="deb">Debênture</option>
                      <option value="fmm">Fundo multimercado</option>
                      <option value="fia">Fundo de ações</option>
                  </select>
              </div>

              <div class="col-md-2">
                  <label class="form-label">Rendimento anual (R$)</label>
                  <input id="valor" type="number" class="form-control" min="0.01" step="0.01" required>
              </div>

              <div class="col-md-2">
                  <label class="form-label">Correção próximo ano (%)</label>
                  <input id="correcao" type="number" class="form-control" min="0" max="100" step="0.1" required>
              </div>

              <div class="col-12">
                  <button class="btn btn-primary" type="submit" id="btnSalvar">Adicionar Rendimento</button>
              </div>
          </form>
        </div>
      </div>

      <div class="card mb-4">
        <div class="card-header">
          Outros rendimentos registradas
        </div>

        <div class="card-body p-0">
          <table class="table table-striped table-bordered mt-0 mb-0">
              <thead class="table-dark">
              <tr>
                <th>Nome</th>
                <th>Tipo</th>
                <th class="text-right">Valor (R$)</th>
                <th class="text-right">Correção (%)</th>
                <th class="text-center" style="width: 100px">Ações</th>
              </tr>
              </thead>
              <tbody id="tabelaRendimentos">
              </tbody>
          </table>
        </div>
      </div>
    </div>`

  // Indice do rendimento que está sendo editado
  let indiceEdicao = null;

  // Atualiza a tabela com os rendimentos
  function atualizarTabela() {
    var dados = servicoModelo.pegaDados()
    var rendimentos = dados.rendimentos || []

    const tbody = $("#tabelaRendimentos");
    tbody.empty();

    rendimentos.forEach((r, i) => {
        const linha = `
            <tr>
                <td>${r.nome}</td>
                <td>${converteNomeTipo(r.tipo)}</td>
                <td class="text-right">${formataValor(r.valor)}</td>
                <td class="text-right">${r.correcao}%</td>
                <td>
                    <button class="btn btn-warning btn-sm me-2" onclick="componenteEditorRendimentos.editarRendimento(${i})"><i class="bi bi-pencil"></i></button>
                    <button class="btn btn-danger btn-sm" onclick="componenteEditorRendimentos.removerRendimento(${i})"><i class="bi bi-trash"></i></button>
                </td>
            </tr>
        `;

        tbody.append(linha);
    });
  }

  // Converte o tipo de rendimento para um nome amigável
  function converteNomeTipo(tipo) {
    const tipos = {
      "alg": "Aluguel",
      "01": "Janeiro",
      "02": "Fevereiro",
      "03": "Março",
      "04": "Abril",
      "05": "Maio",
      "06": "Junho",
      "07": "Julho",
      "08": "Agosto",
      "09": "Setembro",
      "10": "Outubro",
      "11": "Novembro",
      "12": "Dezembro"
    };
   
    return tipos[tipo] || tipo;
  }

  // Formata valor monetário com separadores de milhar
  function formataValor(valor) {
    return valor.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')
  }

  // Envio do formulário
  function enviarFormulario(e) {
    e.preventDefault();

    const nome = $("#nome").val().trim();
    const tipo = $("#tipo").val();
    const valor = parseFloat($("#valor").val());
    const correcao = parseFloat($("#correcao").val());

    if (!nome) 
      return alert("Informe o nome do rendimento.")

    if (valor <= 0)
      return alert("O valor deve ser maior que zero.");

    if (correcao < 0 || correcao > 100)
        return alert("A correção deve estar entre 0% e 100%.");

    const rendimento = { nome, tipo, valor, correcao };
    var dados = servicoModelo.pegaDados()
    var rendimentos = dados.rendimentos || []

    if (indiceEdicao !== null) {
        rendimentos[indiceEdicao] = rendimento
        indiceEdicao = null
        $("#btnSalvar").text("Adicionar Rendimento")
    } else {
        rendimentos.push(rendimento);
    }

    dados.rendimentos = rendimentos
    servicoModelo.salvaDados(dados);

    this.reset();
    atualizarTabela();
  }

  // Editar rendimento
  function editarRendimento(index) {
    var dados = servicoModelo.pegaDados()
    var rendimentos = dados.rendimentos || []

    const rendimento = rendimentos[index]
    indiceEdicao = index

    $("#nome").val(rendimento.nome)
    $("#tipo").val(rendimento.tipo)
    $("#valor").val(rendimento.valor)
    $("#correcao").val(rendimento.correcao)
    $("#btnSalvar").text("Salvar Alterações")
  }

  // Remover rendimento
  function removerRendimento(index) {
    var dados = servicoModelo.pegaDados()
    var rendimentos = dados.rendimentos || []

    if (confirm("Deseja realmente excluir este rendimento?")) {
      rendimentos.splice(index, 1)
      dados.rendimentos = rendimentos
      servicoModelo.salvaDados(dados)
      atualizarTabela()
    }
  }

  // Prepara e apresenta o componente
  function apresenta() {
    $("#rendimentoForm").on("submit", enviarFormulario)
    atualizarTabela()
  }

  return { template, apresenta, editarRendimento, removerRendimento }
}()