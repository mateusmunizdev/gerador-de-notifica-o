import { useAuth } from "../hooks/useAuth";
import { useState, useEffect } from "react";
import { supabase } from "../utils/supabase";

const getInitials = (nome) => {
    if (!nome) return "??";
    return nome.split(".").map(p => p[0]?.toUpperCase()).join("") || "??";
};

export default function Equipe() {
    const { session } = useAuth();
    const [nomeEquipe, setNomeEquipe] = useState([]);

    useEffect(() => {
        async function fetchUser() {
            if (session?.user) {
                const { data, error } = await supabase
                    .from("usuarios")
                    .select("*")
                    .order('id', { ascending: true });

                if (error) {
                    console.error("Erro ao buscar equipe:", error);
                } else if (data) {
                    setNomeEquipe(data);
                }
            }
        }
        fetchUser();
    }, [session]);

    const apelidos = {
        "mateus.muniz": "Matias Mix",
        "stefanie.rodrigues": "Stereré",
        "paulo.anderson": "Paulo Mocotó",
        "larissa.pereira": "Irmã Charissa",
        "ana.muniz": "Pitoco de gente",
        "joy.craveiro": "Mano Joiel Coveiro",
        "antonio.mororo": "Atoio",
        "francisca.oliveira": "Frantchesca",
        "jardel.soares": "Jardelson",
        // adicione mais apelidos aqui: "nome.sobrenome": "Apelido"
    };

    const getNome = (usuario) => apelidos[usuario.nome] ?? usuario.nome_saudacao;
    const isSupervisor = (usuario) => usuario.nome === "jardel.soares";
    const ativos = nomeEquipe.filter(u => u.ativo);

    return (
        <div style={{ minHeight: "100dvh", background: "linear-gradient(135deg, #050b16 0%, #0a1628 60%, #050b16 100%)", padding: "32px 16px" }}>
            {/* Header */}
            <div style={{ textAlign: "center", marginBottom: "40px" }}>
                <p style={{ color: "#00CED1", fontSize: "13px", letterSpacing: "4px", textTransform: "uppercase", marginBottom: "8px", opacity: 0.8 }}>
                    Os Lendários da OST
                </p>
                <h1 style={{ fontSize: "clamp(24px, 5vw, 40px)", fontWeight: 800, color: "#fff", margin: 0, lineHeight: 1.1 }}>
                    Hall da <span style={{ color: "#00CED1" }}>Fama</span>
                </h1>
                <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "14px", marginTop: "8px" }}>
                    Cada um com seu apelido merecido
                </p>
                <div style={{ width: "60px", height: "3px", background: "linear-gradient(90deg, #00CED1, #D97706)", borderRadius: "99px", margin: "16px auto 0" }} />
            </div>

            {/* Grid */}
            <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
                gap: "16px",
                maxWidth: "900px",
                margin: "0 auto"
            }}>
                {ativos.map((usuario, index) => (
                    <div
                        key={usuario.id}
                        className="fade-in"
                        style={{
                            animationDelay: `${index * 80}ms`,
                            background: "rgba(255,255,255,0.03)",
                            border: isSupervisor(usuario)
                                ? "1.5px solid #D97706"
                                : "1.5px solid rgba(0,206,209,0.2)",
                            borderRadius: "16px",
                            padding: "20px 16px",
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            gap: "10px",
                            position: "relative",
                            backdropFilter: "blur(8px)",
                            boxShadow: isSupervisor(usuario)
                                ? "0 0 24px rgba(217, 119, 6, 0.2)"
                                : "0 4px 20px rgba(0,0,0,0.3)",
                            transition: "transform 0.2s, box-shadow 0.2s",
                            cursor: "default",
                        }}
                        onMouseEnter={e => {
                            e.currentTarget.style.transform = "translateY(-4px)";
                            e.currentTarget.style.boxShadow = isSupervisor(usuario)
                                ? "0 8px 32px rgba(217,119,6,0.35)"
                                : "0 8px 32px rgba(0,206,209,0.2)";
                        }}
                        onMouseLeave={e => {
                            e.currentTarget.style.transform = "translateY(0)";
                            e.currentTarget.style.boxShadow = isSupervisor(usuario)
                                ? "0 0 24px rgba(217,119,6,0.2)"
                                : "0 4px 20px rgba(0,0,0,0.3)";
                        }}
                    >
                        {/* Badge supervisor */}
                        {isSupervisor(usuario) && (
                            <span style={{
                                position: "absolute",
                                top: "-10px",
                                left: "50%",
                                transform: "translateX(-50%)",
                                background: "linear-gradient(90deg, #B45309, #D97706)",
                                color: "#fff",
                                fontSize: "10px",
                                fontWeight: 700,
                                letterSpacing: "1.5px",
                                textTransform: "uppercase",
                                padding: "3px 10px",
                                borderRadius: "99px",
                                whiteSpace: "nowrap",
                                boxShadow: "0 2px 12px rgba(180,83,9,0.6)",
                                animation: "pulse 2s infinite",
                            }}>
                                Supervisor
                            </span>
                        )}

                        {/* Avatar com iniciais */}
                        <div style={{
                            width: "52px",
                            height: "52px",
                            borderRadius: "50%",
                            background: isSupervisor(usuario)
                                ? "linear-gradient(135deg, #B45309, #D97706)"
                                : "linear-gradient(135deg, #00CED1, #20B2AA)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "16px",
                            fontWeight: 800,
                            color: "#fff",
                            boxShadow: isSupervisor(usuario)
                                ? "0 0 16px rgba(180,83,9,0.5)"
                                : "0 0 16px rgba(0,206,209,0.35)",
                            flexShrink: 0,
                        }}>
                            {getInitials(usuario.nome)}
                        </div>

                        {/* Nome saudação (nome real) */}
                        <p style={{ margin: 0, color: "rgba(255,255,255,0.5)", fontSize: "11px", letterSpacing: "0.5px" }}>
                            {usuario.nome_saudacao}
                        </p>

                        {/* Apelido em destaque */}
                        <p style={{
                            margin: 0,
                            color: isSupervisor(usuario) ? "#D97706" : "#00CED1",
                            fontSize: "15px",
                            fontWeight: 700,
                            textAlign: "center",
                            lineHeight: 1.3,
                        }}>
                            {getNome(usuario)}
                        </p>
                    </div>
                ))}
            </div>

            {/* Rodapé engraçado */}
            {ativos.length > 0 && (
                <p style={{ textAlign: "center", color: "rgba(255,255,255,0.2)", fontSize: "12px", marginTop: "48px" }}>
                    {ativos.length} almas corajosas trabalhando... ou tentando
                </p>
            )}
        </div>
    );
};