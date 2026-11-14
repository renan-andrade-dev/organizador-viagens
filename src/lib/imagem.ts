// Prepara a foto no próprio aparelho antes de enviar: reduz o tamanho (o plano grátis tem 1 GB) e,
// ao redesenhar a imagem, descarta os dados embutidos pelo celular (GPS, modelo do aparelho, data).

const GRANDE = { lado: 1600, qualidade: 0.82 };
const PEQUENA = { lado: 480, qualidade: 0.72 };

function redesenhar(imagem: ImageBitmap, { lado, qualidade }: { lado: number; qualidade: number }) {
  const escala = Math.min(1, lado / Math.max(imagem.width, imagem.height));
  const largura = Math.round(imagem.width * escala);
  const altura = Math.round(imagem.height * escala);
  const tela = document.createElement("canvas");
  tela.width = largura;
  tela.height = altura;
  tela.getContext("2d")!.drawImage(imagem, 0, 0, largura, altura);

  return new Promise<{ arquivo: Blob; largura: number; altura: number }>((resolver, rejeitar) => {
    tela.toBlob(
      (arquivo) => (arquivo ? resolver({ arquivo, largura, altura }) : rejeitar(new Error("Não deu para preparar a foto."))),
      "image/jpeg",
      qualidade,
    );
  });
}

export async function prepararFoto(original: File) {
  // "from-image": respeita a rotação que o celular gravou (foto em pé continua em pé)
  const imagem = await createImageBitmap(original, { imageOrientation: "from-image" });
  try {
    const [grande, pequena] = await Promise.all([redesenhar(imagem, GRANDE), redesenhar(imagem, PEQUENA)]);
    return { grande, pequena };
  } finally {
    imagem.close();
  }
}
