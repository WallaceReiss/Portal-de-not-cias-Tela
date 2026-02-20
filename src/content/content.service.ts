
import { Injectable, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { GeneratePostDto } from './dto/generate-post.dto';
import axios from 'axios';
import * as cheerio from 'cheerio';
import { ConfigService } from '@nestjs/config';
import { MOCK_IA_CONTENT, MOCK_IA_TAGS } from './content.mock';

@Injectable()
export class ContentService {
    constructor(private readonly configService: ConfigService) { }

    async generatePost(generatePostDto: GeneratePostDto) {
        const { url } = generatePostDto;
        const openaiApiKey = this.configService.get<string>('openaiApiKey');
        const wordpressWebhookUrl = process.env.wordpressWebhookUrl || '';
        const wordpressToken = process.env.wordpressToken;

        let iaContent = '';
        let iaTags: string[] = [];
        let wordpressResponse: any = null;

        // IA: mock se faltar chave, real se tiver chave
        if (!openaiApiKey) {
            // Mock apenas para o conteúdo/tags
            const mockOpenAIResponse = `Texto reescrito: ${MOCK_IA_CONTENT}\nTags: ${MOCK_IA_TAGS.join(', ')}`;
            const textoMatch = mockOpenAIResponse.match(/Texto reescrito:(.*)\nTags:/s);
            const tagsMatch = mockOpenAIResponse.match(/Tags:(.*)/);
            iaContent = textoMatch ? textoMatch[1].trim() : mockOpenAIResponse;
            iaTags = tagsMatch ? tagsMatch[1].split(',').map(t => t.trim()).filter(Boolean) : [];
        } else {
            let html: string;
            try {
                console.log(`[ContentService] Buscando URL: ${url}`);
                const response = await axios.get(url);
                html = response.data;
            } catch (error) {
                console.error(`[ContentService] Erro ao buscar URL:`, error?.message);
                throw new BadRequestException('Não foi possível acessar a URL informada.');
            }

            // Extrair texto principal do HTML
            let extractedText = '';
            try {
                console.log(`[ContentService] Extraindo texto do HTML`);
                const $ = cheerio.load(html);
                extractedText = $('article').text() || $('main').text() || $('body').text();
                extractedText = extractedText.trim();
            } catch (error) {
                console.error(`[ContentService] Erro ao extrair texto:`, error?.message);
                throw new InternalServerErrorException('Erro ao extrair conteúdo da página.');
            }

            // Integração real com IA (OpenAI)
            const prompt = `Reescreva ou resuma criativamente o texto abaixo. Ao final, sugira até 5 tags relevantes separadas por vírgula, no formato:\n---\nTexto reescrito: <texto>\nTags: <tag1, tag2, tag3>`;
            const promptFull = `${prompt}\nTexto original:\n${extractedText}`;
            try {
                console.log('[ContentService] Enviando texto para IA');
                const iaResponse = await axios.post('https://api.openai.com/v1/chat/completions', {
                    model: 'gpt-3.5-turbo',
                    messages: [{ role: 'user', content: promptFull }],
                }, {
                    headers: {
                        'Authorization': `Bearer ${openaiApiKey}`,
                        'Content-Type': 'application/json',
                    },
                });
                const iaRaw = iaResponse.data.choices[0].message.content;
                // Parsing: busca texto e tags
                const textoMatch = iaRaw.match(/Texto reescrito:(.*)\nTags:/s);
                const tagsMatch = iaRaw.match(/Tags:(.*)/);
                iaContent = textoMatch ? textoMatch[1].trim() : iaRaw;
                iaTags = tagsMatch ? tagsMatch[1].split(',').map(t => t.trim()).filter(Boolean) : [];
            } catch (error) {
                console.error('[ContentService] Erro ao chamar IA:', error?.response?.data || error?.message || error);
                iaContent = '[ERRO AO CHAMAR IA: configure a chave corretamente]';
                iaTags = [];
            }
        }

        // Sempre tenta publicar no WordPress real se configs presentes
        if (wordpressWebhookUrl && wordpressToken) {
            try {
                console.log('[ContentService] Enviando post para WordPress');
                wordpressResponse = await axios.post(
                    wordpressWebhookUrl,
                    {
                        title: iaContent.substring(0, 50) + '...',
                        content: iaContent,
                        tags: iaTags.length ? iaTags : ['tag1', 'tag2', 'tag3'],
                    },
                    {
                        headers: {
                            'Authorization': `Bearer ${wordpressToken}`,
                            'Content-Type': 'application/json',
                        },
                    },
                );
            } catch (error) {
                console.error('[ContentService] Erro ao enviar para WordPress:', error?.message);
                wordpressResponse = { error: 'Falha ao enviar para o WordPress', details: error?.message };
            }
            // Retorno final inclui resposta real do WordPress
            return {
                title: iaContent.substring(0, 50) + '...',
                content: iaContent,
                tags: iaTags.length ? iaTags : ['tag1', 'tag2', 'tag3'],
                urlRecebida: url,
                wordpressResponse: wordpressResponse?.data || wordpressResponse,
            };
        } else {
            // Só retorna mock fixo se NÃO houver configs do WordPress
            return {
                title: iaContent.substring(0, 50) + '...',
                content: iaContent,
                tags: iaTags.length ? iaTags : ['tag1', 'tag2', 'tag3'],
                urlRecebida: url,
                wordpressResponse: {
                    id: 123,
                    title: iaContent.substring(0, 50) + '...',
                    content: iaContent,
                    tags: iaTags,
                    status: 'publish',
                    message: 'Mock: post publicado com sucesso no WordPress!'
                }
            };
        }
    }

}

