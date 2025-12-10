var componenteCalculadora = function() {

    // Template da página da calculadora
    const template = `
      <div class="container">
        <h2 class="text-left">Calculadora</h2>
        <div id="mensagem-calculadora" class="mt-3"></div>

        <h5 class="mt-8 text-left">Próximo resultado</h5>
        <div id="proximo-resultado" class="mt-3"></div>
      </div>`

    // Prepara a página da calculadora
    function apresenta() {
    }

    return { template, apresenta }
}()