var componenteEditorReceitas = function() {

  // Template da página de receitas
  const template = `
    <div class="container mt-4">
      <h2 class="mb-4">Receitas vindas de empresas</h2>

      <div class="card mb-4">
        <div class="card-header">
          Criar ou editar receitas vindas de empresas
        </div>

        <div class="card-body">
          <form id="receitaForm" class="row g-3">
              <div class="col-md-6">
                  <label class="form-label">Nome da empresa</label>
                  <input id="nomeEmpresa" type="text" class="form-control" required>
              </div>

              <div class="col-md-6">
                  <label class="form-label">CNPJ</label>
                  <input id="cnpj" type="text" class="form-control" required placeholder="00.000.000/0000-00">
              </div>

              <div class="col-md-4">
                  <label class="form-label">Tipo da receita</label>
                  <select id="tipo" class="form-select" required>
                      <option value="salario">Salário</option>
                      <option value="dividendo">Dividendo</option>
                  </select>
              </div>

              <div class="col-md-4">
                  <label class="form-label">Mês da receita</label>
                  <select id="mes" class="form-select" required>
                      <option value="00">Todos os meses</option>
                      <option value="01">Janeiro</option>
                      <option value="02">Fevereiro</option>
                      <option value="03">Março</option>
                      <option value="04">Abril</option>
                      <option value="05">Maio</option>
                      <option value="06">Junho</option>
                      <option value="07">Julho</option>
                      <option value="08">Agosto</option>
                      <option value="09">Setembro</option>
                      <option value="10">Outubro</option>
                      <option value="11">Novembro</option>
                      <option value="12">Dezembro</option>
                  </select>
              </div>

              <div class="col-md-2">
                  <label class="form-label">Valor mensal (R$)</label>
                  <input id="valor" type="number" class="form-control" min="0.01" step="0.01" required>
              </div>

              <div class="col-md-2">
                  <label class="form-label">Desconto mensal (%)</label>
                  <input id="desconto" type="number" class="form-control" min="0" max="100" step="0.1" required>
              </div>

              <div class="col-12">
                  <button class="btn btn-primary" type="submit" id="btnSalvar">Adicionar Receita</button>
              </div>
          </form>
        </div>
      </div>

      <div class="card mb-4">
        <div class="card-header">
          Receitas de empresas registradas
        </div>

        <div class="card-body p-0">
          <table class="table table-striped table-bordered mt-0 mb-0">
              <thead class="table-dark">
              <tr>
                <th>Empresa</th>
                <th>CNPJ</th>
                <th>Tipo</th>
                <th>Mês</th>
                <th class="text-right">Valor Mensal (R$)</th>
                <th class="text-right">Desconto (%)</th>
                <th class="text-center" style="width: 100px">Ações</th>
              </tr>
              </thead>
              <tbody id="tabelaReceitas">
              </tbody>
          </table>
        </div>
      </div>
    </div>`

  // Indice da receita que está sendo editada
  let indiceEdicao = null;

  // Atualiza a tabela com as receitas
  function atualizarTabela() {
    var dados = servicoModelo.pegaDados()
    var receitas = dados.receitas || []

    const tbody = $("#tabelaReceitas");
    tbody.empty();

    receitas.forEach((r, i) => {
        const linha = `
            <tr>
                <td>${r.nomeEmpresa}</td>
                <td>${r.cnpj}</td>
                <td>${converteNomeTipo(r.tipo)}</td>
                <td>${converteNomeMes(r.mes)}</td>
                <td class="text-right">${formataValor(r.valor)}</td>
                <td class="text-right">${r.desconto}%</td>
                <td>
                    <button class="btn btn-warning btn-sm me-2" onclick="componenteEditorReceitas.editarReceita(${i})"><i class="bi bi-pencil"></i></button>
                    <button class="btn btn-danger btn-sm" onclick="componenteEditorReceitas.removerReceita(${i})"><i class="bi bi-trash"></i></button>
                </td>
            </tr>
        `;

        tbody.append(linha);
    });
  }

  // Converte o tipo de receita para um nome amigável
  function converteNomeTipo(tipo) {
    if (tipo === "salario") return "Salário";
    if (tipo === "dividendo") return "Dividendo";
    return tipo;
  }

  // Converte o número do mês para o nome do mês
  function converteNomeMes(mes) {
    const meses = {
      "00": "Todos os meses",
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
   
    return meses[mes] || mes;
  }

  // Formata valor monetário com separadores de milhar
  function formataValor(valor) {
    return valor.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')
  }

  // Valida o CNPJ
  function validaCNPJ(cnpj) {

    // Remove tudo que não for número
    cnpj = cnpj.replace(/\D/g, '');

    // CNPJ precisa ter 14 dígitos
    if (cnpj.length !== 14) 
      return false;

    // Elimina sequências inválidas (111..., 222..., etc.)
    if (/^(\d)\1+$/.test(cnpj)) 
      return false;

    // Cálculo do primeiro dígito verificador
    let soma = 0;
    let peso = 5;

    for (let i = 0; i < 12; i++) {
        soma += parseInt(cnpj[i]) * peso;
        peso = (peso === 2) ? 9 : peso - 1;
    }

    let digito1 = soma % 11;
    digito1 = digito1 < 2 ? 0 : 11 - digito1;

    if (parseInt(cnpj[12]) !== digito1) 
      return false;

    // Cálculo do segundo dígito verificador
    soma = 0;
    peso = 6;

    for (let i = 0; i < 13; i++) {
        soma += parseInt(cnpj[i]) * peso;
        peso = (peso === 2) ? 9 : peso - 1;
    }

    let digito2 = soma % 11;
    digito2 = digito2 < 2 ? 0 : 11 - digito2;

    if (parseInt(cnpj[13]) !== digito2) 
      return false;

    return true;
  }

  // Envio do formulário
  function enviarFormulario(e) {
    e.preventDefault();

    const nomeEmpresa = $("#nomeEmpresa").val().trim();
    const cnpj = $("#cnpj").val().trim();
    const tipo = $("#tipo").val();
    const mes = $("#mes").val();
    const valor = parseFloat($("#valor").val());
    const desconto = parseFloat($("#desconto").val());

    if (!nomeEmpresa) 
      return alert("Informe o nome da empresa.")

    if (!validaCNPJ(cnpj))
      return alert("O CNPJ da empresa não á válido.")

    if (valor <= 0)
      return alert("O valor deve ser maior que zero.");

    if (desconto < 0 || desconto > 100)
        return alert("O desconto deve estar entre 0% e 100%.");

    const receita = { nomeEmpresa, cnpj, tipo, mes, valor, desconto };
    var dados = servicoModelo.pegaDados()
    var receitas = dados.receitas || []

    if (indiceEdicao !== null) {
        receitas[indiceEdicao] = receita
        indiceEdicao = null
        $("#btnSalvar").text("Adicionar Receita")
    } else {
        receitas.push(receita);
    }

    dados.receitas = receitas
    servicoModelo.salvaDados(dados);

    this.reset();
    atualizarTabela();
  }

  // Editar receita
  function editarReceita(index) {
    var dados = servicoModelo.pegaDados()
    var receitas = dados.receitas || []

    const receita = receitas[index]
    indiceEdicao = index

    $("#nomeEmpresa").val(receita.nomeEmpresa)
    $("#cnpj").val(receita.cnpj)
    $("#tipo").val(receita.tipo)
    $("#mes").val(receita.mes)
    $("#valor").val(receita.valor)
    $("#desconto").val(receita.desconto)
    $("#btnSalvar").text("Salvar Alterações")
  }

  // Remover receita
  function removerReceita(index) {
    var dados = servicoModelo.pegaDados()
    var receitas = dados.receitas || []

    if (confirm("Deseja realmente excluir esta receita?")) {
      receitas.splice(index, 1)
      dados.receitas = receitas
      servicoModelo.salvaDados(dados)
      atualizarTabela()
    }
  }

  // Prepara e apresenta o componente
  function apresenta() {
    $("#receitaForm").on("submit", enviarFormulario)
    $("#cnpj").mask("00.000.000/0000-00")
    atualizarTabela()
  }

  return { template, apresenta, editarReceita, removerReceita }
}()