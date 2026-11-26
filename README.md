# Moldart · Custos 3D

App pessoal em React Native, Expo SDK 58 e TypeScript. Interface implementada a partir do PDF fornecido, com três abas, cadastro de produto em duas etapas e cadastro de filamento em painel inferior.

## Executar no Expo Go

```sh
cd /Users/filipi/Documents/Code/Estudos/moldart
npm install
npm start
```

Abra o QR code no Expo Go compatível com SDK 58. O computador e o celular precisam estar na mesma rede. No iPhone, siga as exigências de login da versão instalada do Expo Go. Consulte https://expo.dev/go para obter a versão compatível. Não precisa de backend, banco remoto, chaves de API ou EAS para usar o app no Expo Go.

Outros comandos: `npm run android`, `npm run ios`, `npm run web` e `npm run check` (TypeScript, ESLint e testes do domínio). Para testar no navegador, execute `npm run web`.

## Arquitetura MVVM

```text
src/
  app/          Rotas e layouts do Expo Router
  models/       Entidades, cálculo financeiro e dados iniciais
  services/     Repositório AsyncStorage e serviço de fotos locais
  viewmodels/   Estado, validações e ações de cada formulário
  views/        Telas React Native, componentes e tema
assets/images/  Logo e fotos extraídas do material fornecido
tests/          Testes de regras financeiras e validação
```

As Views usam os ViewModels. Os ViewModels validam os formulários e chamam os Models e Services. O `AppProvider` compartilha os dados e serializa as gravações; a interface só confirma o salvamento depois que o armazenamento conclui a operação. Os cálculos ficam em funções puras, sem dependência das telas.

## Dados e imagens locais

- AsyncStorage mantém um documento JSON versionado na chave `@moldart/data/v1`, sem conexão com servidores.
- Na primeira execução são criados os dois produtos e três filamentos ilustrativos do PDF, com parâmetros compatíveis com o exemplo de Mini Jesus. Eles podem ser editados normalmente.
- As fotos de exemplo e fontes Lato são incluídas no bundle. No Android/iOS, uma foto escolhida da galeria é copiada para `Paths.document/product-photos`, evitando depender do cache temporário da galeria.
- No navegador, a foto é persistida como data URI. O limite de armazenamento do navegador é menor; caso o limite seja atingido, o formulário informa a falha e mantém os dados anteriores.
- Os dados ficam vinculados à instalação. Desinstalar o app ou limpar os dados do Expo Go/navegador pode apagá-los. Não há sincronização ou backup remoto.

## Regras implementadas

Cada produto guarda uma cópia dos parâmetros e do preço do filamento usados no cálculo. Editar configurações ou filamentos não altera produtos cadastrados. Na edição do produto, use **Recalcular com valores atuais** e depois **Salvar produto** para atualizar essa cópia. Alterar os dados da própria peça atualiza a estimativa com as taxas salvas; escolher um filamento diferente usa o preço desse novo material. Nenhuma dessas ações modifica o estoque.

Horas e minutos são validados separadamente. Acabamento pode ser zero; impressão e peso devem ser positivos. Custos, estoque e taxas aceitam zero. O preço de venda é opcional; preenchido, deve ser pelo menos R$ 0,01. Valores numéricos aceitam vírgula ou ponto como separador decimal, sem separador de milhar. Margem desejada aceita de 0% até menos de 100%.

Cada componente é arredondado para centavos antes da soma. O preço sugerido é arredondado para cima. O exemplo de Mini Jesus resulta em **R$ 19,25** de custo, **R$ 24,07** sugeridos para 20%, **R$ 5,75** de lucro e **23,0%** de margem na venda a R$ 25,00. Preços abaixo do custo exibem prejuízo e margem negativa; ausência de preço mantém lucro e margem em branco.

## Criação do projeto

O projeto foi iniciado com o comando oficial:

```sh
npx create-expo-app@latest moldart --template blank-typescript --yes
npx expo install expo-router react-native-safe-area-context react-native-screens expo-linking expo-constants expo-font expo-image-picker expo-file-system @react-native-async-storage/async-storage @expo/vector-icons react-dom react-native-web @expo-google-fonts/lato decimal.js
npx expo install --dev tsx eslint eslint-config-expo @types/node
```

APIs conferidas na documentação do SDK 58: https://docs.expo.dev/versions/v58.0.0/ e https://docs.expo.dev/router/installation/.
