# Financeiro

- `model/ApiFinanceRepository.js` consulta e mantém movimentações em `/api/v1/movimentacoes`.
- `viewmodel/useApiFinanceViewModel.js` coordena a carga e as operações de gravação.
- `model/financeDashboard.js` calcula totais, vencimentos, pendências e a série de seis meses a partir das movimentações já carregadas.
- `viewmodel/useFinanceDashboardViewModel.js`: entrega essa projeção à View.
- `viewmodel/useFinancePopover.js` usa o popover compartilhado para o seletor de mês.
- `view/FinanceDashboard.jsx`: gráfico, pendências e tabela com consulta de detalhes dos registros existentes.
- `view/MonthPicker.jsx`: seleção compacta de mês/ano no padrão dos controles de data e horário.
- `view/FinanceActions.jsx` usa o [menu compartilhado](../../ui/README.md) para **Registrar pagamento** e **Registrar gasto**.
- `view/Finance.module.css`: estilos locais baseados nos tokens globais do design system.

Receitas e despesas do gráfico e da tabela são registros com status `Pago`.
Pendências são receitas com status `Pendente` no mês selecionado; o campo `date` representa o vencimento enquanto o recebimento está pendente.
Datas anteriores ao dia atual são destacadas como atrasadas. A consulta atual carrega a primeira página da API e pede até 200 movimentações. Os cálculos refletem os registros dessa página.

Teste: `node --test src/features/finance/model/financeDashboard.test.js`.
