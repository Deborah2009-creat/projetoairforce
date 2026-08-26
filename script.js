const WHATSAPP_NUMBER = "5511999999999"; 

document.addEventListener("DOMContentLoaded", () => {
    const colorButtons = document.querySelectorAll(".color-btn");
    const designButtons = document.querySelectorAll(".design-btn");
    const sizeButtons = document.querySelectorAll(".size-btn");
    
    const selectedColorName = document.getElementById("selectedColorName");
    const selectedDesignName = document.getElementById("selectedDesignName");
    const selectedSizeName = document.getElementById("selectedSizeName");
    const productImage = document.getElementById("productImage");
    
    const cepInput = document.getElementById("cep");
    const ruaInput = document.getElementById("rua");
    const bairroInput = document.getElementById("bairro");
    const numeroInput = document.getElementById("numero");
    const cepLoading = document.getElementById("cepLoading");
    const feedbackMessage = document.getElementById("feedbackMessage");
    
    const btnSalvar = document.getElementById("btnSalvar");
    const btnCancelar = document.getElementById("btnCancelar");
    const btnExcluir = document.getElementById("btnExcluir");
    const btnContinuar = document.getElementById("btnContinuar");
    
    const summarySection = document.getElementById("summarySection");
    const sumColor = document.getElementById("sumColor");
    const sumDesign = document.getElementById("sumDesign");
    const sumSize = document.getElementById("sumSize");
    const sumAddress = document.getElementById("sumAddress");
    const whatsappBtn = document.getElementById("whatsappBtn");

    let currentState = {
        color: "Branco",
        design: "Branco Clássico",
        size: "",
        image: "images/air-force-branco.jpg",
        cep: "",
        rua: "",
        numero: "",
        bairro: ""
    };

    // Mapeamento de imagens de segurança caso os arquivos locais demorem ou falhem
    const fallbackImages = {
        "Branco": "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=600&q=80",
        "Bege": "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=600&q=80",
        "Preto": "https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?auto=format&fit=crop&w=600&q=80",
        "Azul": "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=600&q=80",
        "Cinza": "https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=600&q=80"
    };

    function updateProductSelection(color, design, imagePath) {
        currentState.color = color;
        currentState.design = design;
        currentState.image = imagePath;

        selectedColorName.textContent = color;
        selectedDesignName.textContent = design;

        // Tenta carregar a imagem local, se falhar ou der erro, usa a imagem de segurança da cor
        productImage.onerror = () => {
            productImage.src = fallbackImages[color] || fallbackImages["Branco"];
        };
        productImage.src = imagePath;

        colorButtons.forEach(btn => {
            if (btn.dataset.color === color) {
                btn.classList.add("active");
            } else {
                btn.classList.remove("active");
            }
        });

        designButtons.forEach(btn => {
            if (btn.dataset.design === design) {
                btn.classList.add("active");
            } else {
                btn.classList.remove("active");
            }
        });
    }

    function loadFromLocalStorage() {
        const saved = localStorage.getItem("airForceNikeOrder");
        if (saved) {
            try {
                const data = JSON.parse(saved);
                currentState = data;
                
                updateProductSelection(currentState.color, currentState.design, currentState.image);
                selectedSizeName.textContent = currentState.size || "Nenhum";
                
                cepInput.value = currentState.cep || "";
                ruaInput.value = currentState.rua || "";
                numeroInput.value = currentState.numero || "";
                bairroInput.value = currentState.bairro || "";

                sizeButtons.forEach(btn => {
                    if (btn.dataset.size === currentState.size) btn.classList.add("active");
                    else btn.classList.remove("active");
                });
            } catch (e) {
                console.error("Erro ao carregar dados salvos");
            }
        }
    }

    function showFeedback(text, type) {
        feedbackMessage.textContent = text;
        feedbackMessage.className = `feedback-msg ${type}`;
        feedbackMessage.classList.remove("hidden");
        setTimeout(() => {
            feedbackMessage.classList.add("hidden");
        }, 4000);
    }

    colorButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            updateProductSelection(btn.dataset.color, btn.dataset.design, btn.dataset.img);
        });
    });

    designButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            updateProductSelection(btn.dataset.color, btn.dataset.design, btn.dataset.img);
        });
    });

    sizeButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            sizeButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            
            currentState.size = btn.dataset.size;
            selectedSizeName.textContent = currentState.size;
        });
    });

    cepInput.addEventListener("blur", async () => {
        const cleanCep = cepInput.value.replace(/\D/g, "");
        if (cleanCep.length !== 8) {
            if(cleanCep.length > 0) showFeedback("CEP inválido. Digite 8 dígitos.", "error");
            return;
        }

        cepLoading.classList.remove("hidden");
        try {
            const response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
            const data = await response.json();
            
            cepLoading.classList.add("hidden");
            
            if (data.erro) {
                showFeedback("CEP não encontrado.", "error");
                ruaInput.value = "";
                bairroInput.value = "";
            } else {
                ruaInput.value = data.logradouro;
                bairroInput.value = data.bairro;
                currentState.cep = cepInput.value;
                currentState.rua = data.logradouro;
                currentState.bairro = data.bairro;
                showFeedback("Endereço preenchido automaticamente!", "success");
            }
        } catch (error) {
            cepLoading.classList.add("hidden");
            showFeedback("Erro ao consultar o CEP.", "error");
        }
    });

    function validateForm() {
        if (!currentState.size) {
            showFeedback("Por favor, selecione o tamanho do tênis.", "error");
            return false;
        }
        if (!cepInput.value || !ruaInput.value || !numeroInput.value || !bairroInput.value) {
            showFeedback("Preencha todos os campos obrigatórios de endereço.", "error");
            return false;
        }
        return true;
    }

    btnSalvar.addEventListener("click", () => {
        if (!validateForm()) return;
        
        currentState.cep = cepInput.value;
        currentState.numero = numeroInput.value;
        currentState.rua = ruaInput.value;
        currentState.bairro = bairroInput.value;

        localStorage.setItem("airForceNikeOrder", JSON.stringify(currentState));
        showFeedback("Produto salvo com sucesso!", "success");
    });

    btnCancelar.addEventListener("click", () => {
        document.getElementById("addressForm").reset();
        sizeButtons.forEach(b => b.classList.remove("active"));
        currentState.size = "";
        selectedSizeName.textContent = "Nenhum";
        summarySection.classList.add("hidden");
        showFeedback("Operação cancelada e formulário limpo.", "error");
    });

    btnExcluir.addEventListener("click", () => {
        if (confirm("Deseja realmente excluir os dados salvos?")) {
            localStorage.removeItem("airForceNikeOrder");
            document.getElementById("addressForm").reset();
            sizeButtons.forEach(b => b.classList.remove("active"));
            currentState.size = "";
            selectedSizeName.textContent = "Nenhum";
            summarySection.classList.add("hidden");
            showFeedback("Dados excluídos com sucesso.", "success");
        }
    });

    btnContinuar.addEventListener("click", () => {
        if (!validateForm()) return;

        currentState.cep = cepInput.value;
        currentState.numero = numeroInput.value;
        currentState.rua = ruaInput.value;
        currentState.bairro = bairroInput.value;

        localStorage.setItem("airForceNikeOrder", JSON.stringify(currentState));

        sumColor.textContent = currentState.color;
        sumDesign.textContent = currentState.design;
        sumSize.textContent = currentState.size;
        sumAddress.textContent = `${currentState.rua}, nº ${currentState.numero} - ${currentState.bairro} (CEP: ${currentState.cep})`;

        summarySection.classList.remove("hidden");
        summarySection.scrollIntoView({ behavior: 'smooth' });
        showFeedback("Pedido processado para resumo com sucesso!", "success");
    });

    whatsappBtn.addEventListener("click", (e) => {
        e.preventDefault();
        const message = encodeURIComponent("Olá! Tenho interesse no Tênis Air Force Nike Feminino.");
        window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`, "_blank");
    });

    loadFromLocalStorage();
});