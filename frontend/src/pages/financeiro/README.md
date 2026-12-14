# Financeiro

- `../../entities/financeiro/repository/RepositorioFinanceiro.js` consulta e mantém movimentações em `/api/v1/movimentacoes`.
- `../../entities/financeiro/viewmodel/useDadosFinanceiroViewModel.js` coordena a carga e as operações de gravação.
- `model/financeiroModel.js` calcula totais, vencimentos, pendências e a série de seis meses a partir das movimentações já carregadas.
- `viewmodel/useFinanceiroViewModel.js`: entrega essa projeção à View.
- `viewmodel/usePainelFlutuanteFinanceiro.js` usa o popover compartilhado para o seletor de mês.
- `view/FinanceiroView.jsx` reúne gráfico, pendências, tabela e a composição das ações no cabeçalho.
- `components/SeletorMes.jsx`: seleção compacta de mês/ano no padrão dos controles de data e horário.
- `components/AcoesFinanceiras.jsx` usa o [menu compartilhado](../../shared/ui/README.md) para **Registrar pagamento** e **Registrar gasto**.
- `view/FinanceiroView.module.css`: estilos locais baseados nos tokens globais do design system.

Receitas e despesas do gráfico e da tabela são registros com status `Pago`.
Pendências são receitas com status `Pendente` no mês selecionado; o campo `date` representa o vencimento enquanto o recebimento está pendente.
Datas anteriores ao dia atual são destacadas como atrasadas. A consulta atual carrega a primeira página da API e pede até 200 movimentações. Os cálculos refletem os registros dessa página.

Teste: `npm run test:model`.
