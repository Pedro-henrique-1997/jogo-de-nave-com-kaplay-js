import kaplay from "kaplay";

kaplay({
    background:[118, 99, 239]
})

loadSprite("nave1", "/sprites/Spaceship1.png")
loadSprite("nave2", "/sprites/Spaceship2.png")
loadSprite("heart", "/sprites/coracao.png")
loadSprite("raio", "/sprites/lightening.png")
loadSprite("nave3", "/sprites/Spaceship3.png")
loadSprite("nave4", "sprites/Spaceship4.png")
loadSprite("missel", "/sprites/missel_30x41.png")

/****************************************************************
ÍNDICE DO CÓDIGO

1 - Variáveis gerais
2 - Criação da nave
3 - Sistema de tiro básico
4 - Sistema de transformação
5 - Gerador de inimigos
6 - Barra de energia
7 - Colisões gerais
8 - Sistema de cura
9 - Especial nave modelo 1
10 - Especial nave modelo 2
11 - Especial nave modelo 3
12 - Especial nave modelo 4
13 - Cena Game Over
14 - Inicialização do jogo
****************************************************************/

let alienigenas = [
	"UFO1",
	"UFO2",
	"Alien1",
	"Alien2",
	"Alien3",
	"Alien4",
]

for(var alien of alienigenas){
	loadSprite(alien, `/sprites/${alien}.png`)
}

scene("jogoDeNave", () => {

	/**********************
	1 - Variáveis gerais
	**********************/

    var naveVelocidade = 500
	var tiroSpeed = 700
	var energiaNave = 1000
	var inimigoVelocidade = 500
	var inimigoEnergia = 300
	var coracaoVelocidade = 600
	var iconeTransformSpeed = 600
	var beamSpeed = 400

	// ESTADO DA NAVE
	let tipoNave = 1


	/**********************
	2 - Criação da nave
	**********************/

	var nave = add([
		sprite("nave1"),
		area(),
		pos(700, 500),
		anchor("center"),
		scale(3),
		health(energiaNave),
	])

	onKeyDown("down", () => nave.move(0, naveVelocidade))
	onKeyDown("up", () => nave.move(0, -naveVelocidade))
	onKeyDown("right", () => nave.move(naveVelocidade, 0))
	onKeyDown("left", () => nave.move(-naveVelocidade, 0))


	/**********************
	3 - Sistema de tiro básico
	**********************/

	function atirar(posicao){
		add([
			rect(12, 48),
			pos(posicao),
			outline(4),
			color(255, 45, 71),
			area(),
			anchor("center"),
			offscreen({destroy: true}),
			move(UP, tiroSpeed),
			"laser",
		])
	}

	onKeyPress("a", () => {
		atirar(nave.pos.sub(16, 0))
		atirar(nave.pos.add(12,0))
	})


	/**********************
	4 - Sistema de transformação
	**********************/

	function transformarNave(numero){

		tipoNave = numero

		if(numero === 1) nave.use(sprite("nave1"))
		if(numero === 2) nave.use(sprite("nave2"))
		if(numero === 3) nave.use(sprite("nave3"))
		if(numero === 4) nave.use(sprite("nave4"))

	}

	function criarIcone(numero, cor, tag){

		const base = add([
			rect(48,48),
			pos(rand(48, width() - 48), 0),
			anchor("center"),
			move(DOWN, iconeTransformSpeed),
			color(...cor),
			outline(4, rgb(0,0,0)),
			area(),
			tag,
		])

		base.add([
			text(String(numero), {size:28}),
			anchor("center"),
			pos(0,0),
			color(0,0,0),
		])
	}

	function gerarIconeTransform1(){criarIcone(1,[0,179,0],"fusao1")}
	function gerarIconeTransform2(){criarIcone(2,[255,215,0],"fusao2")}
	function gerarIconeTransform3(){criarIcone(3,[255,0,0],"fusao3")}
	function gerarIconeTransform4(){criarIcone(4,[0,0,132],"fusao4")}

	loop(5, ()=>gerarIconeTransform4())
	loop(4, ()=>gerarIconeTransform3())
	loop(3, ()=>gerarIconeTransform1())
	loop(2, ()=>gerarIconeTransform2())

	nave.onCollide("fusao1",(f)=>{destroy(f); transformarNave(1)})
	nave.onCollide("fusao2",(f)=>{destroy(f); transformarNave(2)})
	nave.onCollide("fusao3",(f)=>{destroy(f); transformarNave(3)})
	nave.onCollide("fusao4",(f)=>{destroy(f); transformarNave(4)})


	/**********************
	5 - Gerador de inimigos
	**********************/

	function gerarAliens(){
		var et = choose(alienigenas)

		add([
			sprite(et),
		    pos(rand(0, width()), 0),
		    anchor("center"),
		    area(),
			scale(1),
			health(inimigoEnergia),
		    move(DOWN, inimigoVelocidade),
		    offscreen({destroy: true}),
		    "alien",
		])
	}

	loop(1, ()=>gerarAliens())


	/**********************
	6 - Barra de energia
	**********************/

	const barraDeEnergia = add([
		rect(width(), 24),
		pos(0,0),
		color(255,255,0),
		fixed(),
		{
			max:energiaNave,
			set(hp){
				this.width = width() * hp / this.max
			}
		}
	])


	/**********************
	7 - Colisões gerais
	**********************/

	onCollide("laser","alien",(t,a)=>{
		destroy(t)
		a.hurt(35)
	})

	on("death","alien",(et)=>{
		destroy(et)
		addKaboom(et.pos)
	})

	nave.onCollide("alien",()=>{
		nave.hurt(100)
		shake()
		energiaNave -= 100

		if(energiaNave <= 0){
			go("fim")
		}
	})

	nave.onHurt(()=>{
		barraDeEnergia.set(nave.hp())
	})


	/**********************
	8 - Sistema de cura
	**********************/

	function gerarCoracoes(){

		add([
			sprite("heart"),
			area(),
			pos(rand(0,width()),0),
			move(DOWN,coracaoVelocidade),
			anchor("center"),
			"coracao",
		])
	}

	loop(4,()=>gerarCoracoes())

	nave.onCollide("coracao",(c)=>{
		destroy(c)
		nave.heal(60)
		energiaNave += 60
	})

	nave.onHeal(()=>{
		barraDeEnergia.set(nave.hp())
	})


	/**********************
	9 - Especial nave 1
	**********************/

	function raioLaser(posicao){

		add([
			sprite("raio"),
			area(),
			pos(posicao),
			move(UP, beamSpeed),
			anchor("center"),
			offscreen({destroy:true}),
			"raio",
		])
	}

	onCollide("alien","raio",(et,raio)=>{
		destroy(raio)
		et.hurt(80)
	})


	/**********************
	10 - Especial nave 2
	**********************/

	function ondaDeEnergia(posicao){

		const onda = add([
			circle(24),
			pos(posicao),
			opacity(0.5),
			color(0,255,255),
			anchor("center"),
			area({scale:2}),
			{
				raio:24
			}
		])

		onda.onUpdate(()=>{
			onda.raio += 300 * dt()
			onda.scale = vec2(onda.raio/24)

			if(onda.raio >= 300){
				destroy(onda)
			}
		})
	}

	onCollide("onda","alien",(onda,alien)=>{
		alien.hurt(100)
	})


	/**********************
	11 - Especial nave 3
	**********************/

	function ativarTeleguiado(posicaoInicial){

		const alvoMaisProximo = get("alien").sort((a,b)=>{
			return posicaoInicial.dist(a.pos) - posicaoInicial.dist(b.pos)
		})[0]

		if(!alvoMaisProximo) return

		const tiro = add([
			sprite("missel"),
			area(),
			pos(posicaoInicial),
			anchor("center"),
			scale(3),
			{
				alvo:alvoMaisProximo
			}
		])

		tiro.onUpdate(()=>{

			if(!tiro.alvo.exists()){
				destroy(tiro)
				return
			}

			const direcao = tiro.alvo.pos.sub(tiro.pos).unit()
			tiro.move(direcao.scale(800))
		})
	}

	onCollide("tiroTeleguiado","alien",(te,a)=>{
		a.hurt(60)
		destroy(te)
	})


	/**********************
	12 - Especial nave 4
	**********************/

	function chuvaDeMeteoros(){

		for(let i=0;i<10;i++){

			wait(i*0.2,()=>{

				add([
					rect(24,48),
					color(255,120,0),
					area(),
					pos(rand(0,width()),0),
					move(DOWN,800),
					anchor("center"),
					offscreen({destroy:true}),
					"meteoro",
				])
			})
		}
	}

	onCollide("meteoro","alien",(m,a)=>{
		a.hurt(120)
		destroy(m)
	})


	/**********************
	Sistema de uso dos especiais
	**********************/

	onKeyPress("s",()=>{

		if(tipoNave === 1) raioLaser(nave.pos.add(14,0))

		else if(tipoNave === 2) ondaDeEnergia(nave.pos)

		else if(tipoNave === 3) ativarTeleguiado(nave.pos)

		else if(tipoNave === 4) chuvaDeMeteoros()

	})

})


/**********************
13 - Cena Game Over
**********************/

scene("fim",()=>{
	add([
		text("Voce Perdeu"),
		pos(24,25)
	])
})


/**********************
14 - Inicialização
**********************/

go("jogoDeNave")