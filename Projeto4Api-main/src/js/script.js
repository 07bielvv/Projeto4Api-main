// ===============================
// ELEMENTOS DA PÁGINA
// ===============================
const videoElemento = document.getElementById("video");
const botaoScanear = document.getElementById("btn-texto");
const resultado = document.getElementById("saida");
const canvas = document.getElementById("canvas");

// ===============================
// CONFIGURAR CÂMERA
// ===============================
async function configurarCamera() {
    try {
        const midia = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: "environment"
            },
            audio: false
        });

        videoElemento.srcObject = midia;

        // Aguarda o vídeo carregar
        videoElemento.onloadedmetadata = () => {
            videoElemento.play();
        };

    } catch (erro) {
        console.error(erro);
        resultado.innerText =
            "Erro ao acessar a câmera: " + erro.message;
    }
}

// Inicia câmera
configurarCamera();

// ===============================
// BOTÃO DE ESCANEAR TEXTO
// ===============================
botaoScanear.addEventListener("click", async () => {

    try {

        // Verifica se o vídeo está pronto
        if (videoElemento.readyState !== 4) {
            resultado.innerText =
                "A câmera ainda está carregando...";
            return;
        }

        botaoScanear.disabled = true;
        resultado.innerText =
            "Fazendo leitura do texto...";

        const contexto = canvas.getContext("2d");

        // Ajusta tamanho do canvas
        canvas.width = videoElemento.videoWidth;
        canvas.height = videoElemento.videoHeight;

        // Limpa transformações antigas
        contexto.setTransform(1, 0, 0, 1, 0, 0);

        // Melhora a imagem para OCR
        contexto.filter =
            "grayscale(1) contrast(1.5) brightness(1.1)";

        // Desenha o vídeo no canvas
        contexto.drawImage(
            videoElemento,
            0,
            0,
            canvas.width,
            canvas.height
        );

        // ===============================
        // TESSERACT OCR
        // ===============================
        const {
            data: { text }
        } = await Tesseract.recognize(
            canvas,
            "por",
            {
                logger: info => console.log(info)
            }
        );

        const textoFinal = text.trim();

        if (textoFinal.length > 0) {
            resultado.innerText = textoFinal;
        } else {
            resultado.innerText =
                "Nenhum texto identificado.";
        }

    } catch (erro) {

        console.error(erro);

        resultado.innerText =
            "Erro no processamento: " + erro.message;

    } finally {

        botaoScanear.disabled = false;

    }
});