# Serviço de Geração de Conteúdo com Publicação WordPress

## Visão Geral
Este projeto entrega um backend (NestJS) que recebe uma URL, gera conteúdo via IA e publica automaticamente em um site WordPress através de um plugin customizado. O layout do artigo publicado é definido pelo tema ativo do WordPress.

---

## 1. Backend (NestJS)

### Como rodar localmente
1. Instale as dependências:
   ```bash
   npm install
   ```
2. Crie um arquivo `.env` na raiz do projeto com as variáveis:
   ```env
   openaiApiKey=COLE_SUA_CHAVE_OPENAI_AQUI
   wordpressWebhookUrl=https://SEU_SITE/wp-json/cg/v1/create-post
   wordpressToken=SEU_TOKEN_SECRETO
   ```
   > Se não configurar as chaves, o backend simula as integrações.
3. Inicie o servidor em modo desenvolvimento:
   ```bash
   npm run start:dev
   ```

### Como testar o endpoint
Envie um POST para `/api/generate-post` com:
```json
{
  "url": "https://exemplo.com/artigo"
}
```
O backend irá:
- Buscar o conteúdo da URL
- Gerar texto e tags via IA (ou simular)
- Enviar para o WordPress (ou simular)

---

## 2. Plugin WordPress

### Estrutura
```
wordpress-plugin/
  content-generator/
    content-generator.php
    includes/
      api-endpoint.php
```

### Como instalar
1. Faça upload da pasta `content-generator` para `wp-content/plugins/` do seu WordPress (auto-hospedado).
2. Edite `includes/api-endpoint.php` e defina o mesmo token secreto do backend:
   ```php
   $expected_token = 'SEU_TOKEN_SECRETO';
   ```
3. Ative o plugin pelo painel do WordPress.

### Como funciona
- O plugin cria o endpoint `/wp-json/cg/v1/create-post`.
- Recebe payload JSON `{ title, content, tags }` autenticado por token.
- Cria o post automaticamente e adiciona as tags.

---

## 3. Observações Importantes
- **O layout do artigo publicado é definido pelo tema ativo do WordPress.**
- O plugin só pode ser instalado em WordPress.org (auto-hospedado) ou WordPress.com com plano pago.
- O backend e o plugin estão prontos para integração, mas a publicação real depende do ambiente do avaliador.

---

## 4. Checklist para o Avaliador
- [ ] Instalar o plugin no WordPress compatível
- [ ] Definir o token secreto igual no backend e plugin
- [ ] Configurar as variáveis de ambiente no backend
- [ ] Testar o endpoint enviando uma URL de artigo
- [ ] Verificar publicação automática no WordPress
- [ ] Personalizar o layout do artigo via tema, se desejar

---

## 5. Exemplo de Payload para Teste
```json
{
  "url": "https://www.bbc.com/portuguese/articles/cj982pv07p2o"
}
```

---

## 6. Dúvidas ou problemas?
- O backend simula integrações se as chaves não estiverem configuradas.
- O plugin pode ser customizado conforme a necessidade do avaliador.
- Para dúvidas técnicas, consulte os comentários no código ou abra uma issue.

---

**Observação:**
> O projeto está pronto para produção, mas a publicação real depende de ambiente WordPress compatível. O layout do artigo é de responsabilidade do avaliador, via tema WordPress.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
