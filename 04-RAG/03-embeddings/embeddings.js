import { RunnableLambda } from '@langchain/core/runnables';
import { OllamaEmbeddings } from '@langchain/ollama';

// const model = 'nomic-embed-text';
const model = 'bge-m3';

const getEmbeddings = new RunnableLambda({
  async func(text) {
    const embeddings = new OllamaEmbeddings({
      model,
    });
    const embeddedDocuments = await embeddings.embedDocuments([text]);
    return embeddedDocuments;
  },
});

const result = await getEmbeddings.invoke(
  'In ihrem Habitus ähneln sich die meisten heute lebenden Katzenarten recht stark und zeigen trotz teilweise großer Unterschiede in ihrer Größe weitgehend den gleichen Körperbau. Sie haben in der Regel einen schlanken Körper, ein weiches Fell, kurze Gesichter und relativ kleine Schädel. Am stärksten vom Grundtypus weichen hiervon etwa der Gepard (Acinonyx jubatus) mit seinem eher hundeähnlichen Körper oder die Luchse (Lynx) mit einem eher gedrungenen Körperbau ab. Die Körpermaße und das Gewicht reichen von etwa ein bis drei Kilogramm schweren Arten wie der Schwarzfußkatze (Felis nigripes) und der Rostkatze (Prionailurus rubiginosus) bis hin über 300 Kilogramm schweren und mehr als zwei Meter langen männlichen Sibirischen Tiger (Panthera tigris altaica).[1] Sexualdimorphismus ist bei den meisten Arten nur wenig ausgeprägt, in der Regel werden Männchen etwa fünf bis zehn Prozent größer als Weibchen. Eine Ausnahme stellt der Löwe (Panthera leo) dar, bei dem die Männchen sich neben der Größe vor allem durch eine ausgeprägte Mähne von den Weibchen unterscheiden. Bei Arten mit großen Verbreitungsgebieten über mehrere Breitengrade kann die Größe zudem regional unterschiedlich sein; sie folgt dabei der Bergmannschen Regel, wonach die durchschnittliche Körpergröße zu den Polen hin ansteigt. Dies ist beispielsweise beim Puma (Puma concolor) zu beobachten, dessen Verbreitung sich vom südlichen Südamerika über die Äquatorgebiete im nördlichen Südamerika bis in den Norden von Kanada erstreckt und bei dem die Unterschiede in den Körpergrößen etwa hinsichtlich der Schädellänge von Tieren aus unterschiedlichen Regionen bis zu 25 Prozent ausmachen können.',
);

console.log(result[0].length);
console.log(result);

