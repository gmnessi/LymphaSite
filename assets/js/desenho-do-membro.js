// O desenho do membro com a fita em cada ponto e o visor ao lado: a mesma
// ilustração do app (features/perimetria/presenter/widgets/desenho_do_membro.dart).
// Os contornos abaixo são gerados a partir do arquivo do app; não edite à mão.

(function () {
  var SILHUETAS = {"perna_adulto_f":{"articulacao":"joelho","alturaArt":0.445,"larguraArt":0.19,"dedos":[-0.265,-0.06,0.12,0.295],"inicioDedos":0.976,"dobras":[],"polegar":false,"contorno":[[0,0.5,-0.27],[0.05,0.54,-0.27],[0.12,0.53,-0.25],[0.22,0.46,-0.21],[0.32,0.37,-0.16],[0.4,0.28,-0.115],[0.45,0.255,-0.105],[0.5,0.27,-0.125],[0.56,0.3,-0.16],[0.63,0.27,-0.145],[0.72,0.19,-0.1],[0.82,0.125,-0.065],[0.855,0.115,-0.06],[0.89,0.135,-0.08],[0.93,0.17,-0.13],[0.965,0.18,-0.16],[0.985,0.16,-0.16]]},"perna_adulto_m":{"articulacao":"joelho","alturaArt":0.445,"larguraArt":0.19,"dedos":[-0.265,-0.06,0.12,0.295],"inicioDedos":0.976,"dobras":[],"polegar":false,"contorno":[[0,0.43,-0.27],[0.05,0.445,-0.265],[0.12,0.44,-0.255],[0.22,0.41,-0.225],[0.32,0.36,-0.185],[0.4,0.31,-0.15],[0.45,0.3,-0.15],[0.5,0.31,-0.175],[0.555,0.33,-0.21],[0.62,0.29,-0.18],[0.71,0.21,-0.12],[0.82,0.15,-0.085],[0.855,0.145,-0.08],[0.89,0.165,-0.1],[0.93,0.2,-0.15],[0.965,0.21,-0.18],[0.985,0.19,-0.18]]},"perna_crianca_f":{"articulacao":"joelho","alturaArt":0.52,"larguraArt":0.17,"dedos":[-0.265,-0.06,0.12,0.295],"inicioDedos":0.976,"dobras":[],"polegar":false,"contorno":[[0,0.44,-0.25],[0.06,0.46,-0.25],[0.15,0.44,-0.23],[0.26,0.38,-0.19],[0.38,0.31,-0.15],[0.46,0.27,-0.13],[0.52,0.26,-0.13],[0.58,0.28,-0.15],[0.65,0.29,-0.16],[0.74,0.23,-0.12],[0.83,0.16,-0.08],[0.855,0.15,-0.075],[0.89,0.17,-0.1],[0.93,0.2,-0.15],[0.965,0.21,-0.17],[0.985,0.19,-0.17]]},"perna_crianca_m":{"articulacao":"joelho","alturaArt":0.52,"larguraArt":0.17,"dedos":[-0.265,-0.06,0.12,0.295],"inicioDedos":0.976,"dobras":[],"polegar":false,"contorno":[[0,0.41,-0.25],[0.06,0.42,-0.25],[0.15,0.41,-0.24],[0.26,0.37,-0.2],[0.38,0.32,-0.16],[0.46,0.29,-0.15],[0.52,0.285,-0.15],[0.58,0.3,-0.17],[0.64,0.31,-0.18],[0.73,0.25,-0.13],[0.83,0.17,-0.09],[0.855,0.16,-0.085],[0.89,0.18,-0.11],[0.93,0.21,-0.16],[0.965,0.22,-0.18],[0.985,0.2,-0.18]]},"perna_bebe_f":{"articulacao":"covinha","alturaArt":0.52,"larguraArt":0.1,"dedos":[-0.265,-0.06,0.12,0.295],"inicioDedos":0.98,"dobras":[0.265,0.47,0.845],"polegar":false,"contorno":[[0,0.56,-0.33],[0.08,0.6,-0.34],[0.18,0.58,-0.32],[0.265,0.51,-0.275],[0.31,0.55,-0.3],[0.4,0.49,-0.26],[0.47,0.4,-0.205],[0.52,0.38,-0.19],[0.58,0.43,-0.235],[0.66,0.42,-0.225],[0.76,0.34,-0.18],[0.83,0.28,-0.15],[0.855,0.245,-0.13],[0.88,0.28,-0.17],[0.93,0.31,-0.22],[0.965,0.3,-0.235],[0.985,0.26,-0.225]]},"perna_bebe_m":{"articulacao":"covinha","alturaArt":0.52,"larguraArt":0.1,"dedos":[-0.265,-0.06,0.12,0.295],"inicioDedos":0.98,"dobras":[0.265,0.47,0.845],"polegar":false,"contorno":[[0,0.53,-0.33],[0.08,0.56,-0.335],[0.18,0.555,-0.32],[0.265,0.5,-0.28],[0.31,0.53,-0.3],[0.4,0.48,-0.265],[0.47,0.41,-0.215],[0.52,0.39,-0.2],[0.58,0.44,-0.245],[0.66,0.43,-0.235],[0.76,0.35,-0.19],[0.83,0.29,-0.16],[0.855,0.255,-0.14],[0.88,0.29,-0.175],[0.93,0.32,-0.225],[0.965,0.31,-0.24],[0.985,0.27,-0.23]]},"braco_adulto_f":{"articulacao":"cotovelo","alturaArt":0.54,"larguraArt":0.13,"dedos":[-0.24,0,0.24],"inicioDedos":0.935,"dobras":[],"polegar":true,"contorno":[[0,0.25,-0.2],[0.06,0.26,-0.21],[0.18,0.25,-0.2],[0.32,0.22,-0.175],[0.45,0.18,-0.145],[0.54,0.165,-0.13],[0.62,0.175,-0.135],[0.72,0.15,-0.11],[0.82,0.11,-0.08],[0.855,0.1,-0.075],[0.885,0.125,-0.09],[0.915,0.16,-0.1],[0.945,0.15,-0.105],[0.965,0.125,-0.105],[0.985,0.11,-0.1]]},"braco_adulto_m":{"articulacao":"cotovelo","alturaArt":0.54,"larguraArt":0.14,"dedos":[-0.24,0,0.24],"inicioDedos":0.935,"dobras":[],"polegar":true,"contorno":[[0,0.27,-0.21],[0.06,0.285,-0.215],[0.16,0.27,-0.205],[0.3,0.24,-0.19],[0.44,0.2,-0.16],[0.54,0.185,-0.15],[0.61,0.2,-0.16],[0.7,0.17,-0.13],[0.82,0.125,-0.09],[0.855,0.12,-0.085],[0.885,0.14,-0.1],[0.915,0.18,-0.115],[0.945,0.17,-0.12],[0.965,0.145,-0.12],[0.985,0.13,-0.115]]},"braco_crianca_f":{"articulacao":"cotovelo","alturaArt":0.54,"larguraArt":0.12,"dedos":[-0.24,0,0.24],"inicioDedos":0.935,"dobras":[],"polegar":true,"contorno":[[0,0.22,-0.18],[0.08,0.225,-0.18],[0.22,0.21,-0.17],[0.38,0.18,-0.145],[0.54,0.155,-0.12],[0.62,0.165,-0.125],[0.72,0.145,-0.105],[0.82,0.115,-0.08],[0.855,0.105,-0.075],[0.885,0.125,-0.09],[0.915,0.155,-0.1],[0.945,0.145,-0.105],[0.965,0.125,-0.1],[0.985,0.11,-0.095]]},"braco_crianca_m":{"articulacao":"cotovelo","alturaArt":0.54,"larguraArt":0.12,"dedos":[-0.24,0,0.24],"inicioDedos":0.935,"dobras":[],"polegar":true,"contorno":[[0,0.225,-0.185],[0.08,0.23,-0.185],[0.22,0.215,-0.175],[0.38,0.19,-0.155],[0.54,0.165,-0.13],[0.62,0.175,-0.135],[0.72,0.155,-0.115],[0.82,0.125,-0.09],[0.855,0.115,-0.085],[0.885,0.135,-0.1],[0.915,0.165,-0.11],[0.945,0.155,-0.115],[0.965,0.135,-0.11],[0.985,0.12,-0.105]]},"braco_bebe_f":{"articulacao":"covinha","alturaArt":0.54,"larguraArt":0.08,"dedos":[-0.24,0,0.24],"inicioDedos":0.95,"dobras":[0.3,0.845],"polegar":true,"contorno":[[0,0.3,-0.24],[0.08,0.32,-0.25],[0.2,0.31,-0.24],[0.3,0.27,-0.21],[0.36,0.295,-0.225],[0.47,0.25,-0.19],[0.54,0.22,-0.17],[0.6,0.25,-0.185],[0.7,0.235,-0.17],[0.8,0.19,-0.14],[0.855,0.15,-0.11],[0.88,0.19,-0.14],[0.915,0.215,-0.15],[0.945,0.2,-0.155],[0.965,0.175,-0.15],[0.985,0.15,-0.14]]},"braco_bebe_m":{"articulacao":"covinha","alturaArt":0.54,"larguraArt":0.08,"dedos":[-0.24,0,0.24],"inicioDedos":0.95,"dobras":[0.3,0.845],"polegar":true,"contorno":[[0,0.29,-0.24],[0.08,0.305,-0.245],[0.2,0.3,-0.24],[0.3,0.265,-0.21],[0.36,0.285,-0.225],[0.47,0.25,-0.19],[0.54,0.225,-0.175],[0.6,0.255,-0.19],[0.7,0.24,-0.175],[0.8,0.195,-0.145],[0.855,0.155,-0.115],[0.88,0.195,-0.145],[0.915,0.22,-0.155],[0.945,0.205,-0.16],[0.965,0.18,-0.155],[0.985,0.155,-0.145]]}};
  var DADOS = {"formas":{"mulher":{"sutia":true,"virilha":true,"corpo":[[-0.25,0.095],[-0.06,0.095],[-0.02,0.11],[0.02,0.24],[0.05,0.325],[0.1,0.345],[0.2,0.335],[0.3,0.335],[0.38,0.315],[0.46,0.29],[0.54,0.272],[0.6,0.278],[0.68,0.31],[0.78,0.355],[0.88,0.365],[0.98,0.355]],"braco":[[0.02,0.3,0.27],[0.05,0.4,0.29],[0.1,0.465,0.315],[0.18,0.48,0.33],[0.3,0.47,0.34],[0.42,0.455,0.34],[0.54,0.43,0.335],[0.64,0.41,0.33],[0.72,0.395,0.325]]},"homem":{"peitoral":true,"abdomenMarcado":true,"virilha":true,"corpo":[[-0.25,0.11],[-0.06,0.11],[-0.02,0.13],[0.02,0.27],[0.05,0.36],[0.1,0.375],[0.2,0.365],[0.3,0.36],[0.38,0.345],[0.46,0.325],[0.54,0.31],[0.6,0.31],[0.68,0.315],[0.78,0.325],[0.88,0.33],[0.98,0.325]],"braco":[[0.02,0.32,0.29],[0.05,0.43,0.31],[0.1,0.49,0.34],[0.18,0.5,0.355],[0.3,0.49,0.36],[0.42,0.475,0.36],[0.54,0.455,0.355],[0.64,0.435,0.35],[0.72,0.42,0.345]]},"menina":{"corpo":[[-0.25,0.085],[-0.06,0.085],[-0.02,0.1],[0.02,0.21],[0.05,0.29],[0.1,0.305],[0.2,0.3],[0.3,0.295],[0.38,0.29],[0.46,0.28],[0.54,0.268],[0.6,0.272],[0.68,0.29],[0.78,0.312],[0.88,0.318],[0.98,0.312]],"braco":[[0.02,0.27,0.25],[0.05,0.36,0.26],[0.1,0.415,0.285],[0.18,0.43,0.3],[0.3,0.42,0.305],[0.42,0.41,0.305],[0.54,0.395,0.3],[0.64,0.38,0.295],[0.72,0.37,0.29]]},"menino":{"corpo":[[-0.25,0.09],[-0.06,0.09],[-0.02,0.105],[0.02,0.22],[0.05,0.3],[0.1,0.315],[0.2,0.31],[0.3,0.305],[0.38,0.3],[0.46,0.29],[0.54,0.285],[0.6,0.285],[0.68,0.29],[0.78,0.3],[0.88,0.305],[0.98,0.3]],"braco":[[0.02,0.28,0.26],[0.05,0.37,0.27],[0.1,0.425,0.295],[0.18,0.44,0.31],[0.3,0.43,0.315],[0.42,0.42,0.315],[0.54,0.405,0.31],[0.64,0.39,0.305],[0.72,0.38,0.3]]},"bebeMenina":{"musculosDoPescoco":false,"claviculas":false,"costelas":false,"umbigoGrande":true,"corpo":[[-0.25,0.1],[-0.06,0.1],[-0.02,0.12],[0.02,0.2],[0.05,0.27],[0.1,0.3],[0.2,0.305],[0.3,0.31],[0.38,0.32],[0.46,0.335],[0.54,0.345],[0.62,0.35],[0.7,0.348],[0.78,0.34],[0.88,0.335],[0.98,0.33]],"braco":[[0.02,0.24,0.22],[0.05,0.33,0.24],[0.1,0.4,0.27],[0.18,0.43,0.29],[0.3,0.435,0.3],[0.42,0.43,0.31],[0.54,0.42,0.32],[0.64,0.405,0.325],[0.72,0.39,0.325]]},"bebeMenino":{"musculosDoPescoco":false,"claviculas":false,"costelas":false,"umbigoGrande":true,"corpo":[[-0.25,0.105],[-0.06,0.105],[-0.02,0.125],[0.02,0.21],[0.05,0.285],[0.1,0.315],[0.2,0.315],[0.3,0.315],[0.38,0.32],[0.46,0.33],[0.54,0.34],[0.62,0.345],[0.7,0.34],[0.78,0.33],[0.88,0.32],[0.98,0.315]],"braco":[[0.02,0.24,0.22],[0.05,0.33,0.24],[0.1,0.4,0.27],[0.18,0.43,0.29],[0.3,0.435,0.3],[0.42,0.43,0.31],[0.54,0.42,0.32],[0.64,0.405,0.325],[0.72,0.39,0.325]]}},"rostos":{"mulher":{"contorno":[[50,7],[62,8.5],[70.5,14],[75,24],[76,37],[75.5,49],[74,60],[71,70],[66,79],[59.5,86],[54,89.5],[50,90.5]],"orelha":[[75,43],[79,42.5],[81.5,47],[81,54.5],[78.5,59.5],[74.5,61]],"baseDaOrelha":[74.5,60.5],"olhoExterno":[65.5,48],"olhoInterno":[55.5,48],"alturaDoOlho":2.45,"distanciaDaSobrancelha":5.8,"espessuraDaSobrancelha":1,"asaDoNariz":[54.3,62],"cantoDaBoca":[57.5,72],"labioDeCima":70,"labioDeBaixo":75,"anguloDaMandibula":[70.5,70.5],"queixo":[50,88],"submento":[50,93.5],"pescoco":[[60,82],[60.5,97],[61.5,105],[65.5,110],[77,114],[90,117],[101,121]],"alturasDoPescoco":[97,102.5,108],"meiasLargurasDoPescoco":[10.6,11.3,13.5],"cabelo":[[24,41],[22.5,30],[25,19],[32,10],[42,4.8],[52,3.2],[63,4.6],[72,10],[77.5,19],[78.7,30],[77,41],[74.8,37],[73,27.5],[68,20.5],[61,16.8],[57,16.2],[52,17],[44,18.5],[36,22],[29.5,28],[26.5,36]],"mechas":[[[57,16.2],[63,10.5],[71,11.8]],[[57,16.2],[66,15],[74,25]],[[56,16.3],[47,9],[36,10]],[[55,16.6],[41,14],[29,23]]],"raboDeCavalo":[[68,66],[75,74],[79.5,86],[80.5,99],[78.5,110],[75,117],[73.5,111],[74.5,99],[73,87],[69.5,78],[64,72]],"fiosDoRabo":[[[72.5,84],[76.5,96],[77,108]],[[75,83],[78.8,94],[78,105]]],"elasticoDoRabo":[[70.2,80.8],[77.4,78.6]],"cilios":true,"brinco":true,"corDosLabios":1},"homem":{"contorno":[[50,7],[62.5,8.5],[72,14],[76.5,24],[77.5,37],[77.5,49],[76.5,60],[74.5,70.5],[70,79.5],[62,86.5],[55,90],[50,91]],"orelha":[[76.5,43],[80.5,42.5],[83,47],[82.5,54.5],[80,59.5],[76,61]],"baseDaOrelha":[76,60.5],"olhoExterno":[65.5,48],"olhoInterno":[55.5,48],"alturaDoOlho":2.25,"distanciaDaSobrancelha":5.2,"espessuraDaSobrancelha":1.5,"asaDoNariz":[55,62.5],"cantoDaBoca":[57.5,72.5],"labioDeCima":71,"labioDeBaixo":74.8,"anguloDaMandibula":[74.5,70.5],"queixo":[50,88.5],"submento":[50,94],"pescoco":[[63,84],[63.5,97],[64.5,104],[69,109],[80,113],[92,116],[101,121]],"alturasDoPescoco":[97.5,103,108],"meiasLargurasDoPescoco":[13.6,14.2,15.5],"cabelo":[[22,36],[22.5,25],[26.5,15],[35,8],[45,4.3],[55,4.3],[65,7.5],[73.5,14],[77.5,24],[78,36],[75.5,33],[72.5,25.5],[65,20],[56,18.3],[48,18.8],[42,19.8],[35,22.5],[29,27.5],[25.5,33]],"mechas":[[[42,19.8],[52,10.5],[64,9]],[[42,19.8],[54,15],[70,15.5]],[[42,19.8],[34,14.5],[28.5,20]]],"corDaSobrancelha":0.8,"corDosLabios":0.55,"pomoDeAdao":true,"musculosDoPescoco":true},"menina":{"contorno":[[50,6],[63,7.5],[73,14],[78,26],[79,40],[78.5,53],[76.5,64],[72,74],[65.5,82],[58,87.5],[50,89.5]],"orelha":[[77.5,47.5],[81.5,47],[84,51.5],[83.5,58.5],[81,63.5],[77,64.5]],"baseDaOrelha":[77,64],"olhoExterno":[65.5,53],"olhoInterno":[55.5,53],"alturaDoOlho":2.85,"distanciaDaSobrancelha":6.3,"espessuraDaSobrancelha":0.9,"asaDoNariz":[54.3,65],"cantoDaBoca":[56.5,73.5],"labioDeCima":72,"labioDeBaixo":76,"anguloDaMandibula":[72.5,73.5],"queixo":[50,86.5],"submento":[50,92],"pescoco":[[58.5,82],[59,96],[60,104],[64,109],[75,113],[90,116.5],[101,121]],"alturasDoPescoco":[95.5,101,106.5],"meiasLargurasDoPescoco":[9.1,9.8,11.5],"cabelo":[[21.5,42],[20.5,30],[24,17],[33,8],[43,3.5],[57,3.5],[67,8],[76,17],[79.5,30],[78.5,42],[76,38],[74,31],[68,27],[61,28],[55.5,26.5],[50,28],[44.5,26.5],[39,28],[32,27],[26,31],[24,38]],"mechas":[[[50,28],[50,20],[48.5,13]],[[44.5,26.5],[42.5,19],[39,13]],[[55.5,26.5],[58,19],[61.5,13]]],"raboDeCavalo":[[79.5,39.5],[85.5,43.5],[90.5,52],[92.8,64],[92,76],[93,88],[91.5,100],[89.5,110],[86,118],[84,110],[85.5,100],[84.6,88],[85.2,76],[84.5,64],[82.5,53],[80,46]],"fiosDoRabo":[[[82.5,49],[87,62],[87.8,76],[87.5,90],[87.5,106]],[[84.5,47],[89.8,63],[89.5,76],[90.3,90],[88.5,108]]],"xuxinhas":true,"prendedor":[81,41],"dobraDaPalpebra":false,"cilios":true,"tiara":true},"menino":{"contorno":[[50,6],[63,7.5],[73,14],[78,26],[79,40],[78.5,53],[76.5,64],[72,74],[65.5,82],[58,87.5],[50,89.5]],"orelha":[[77.5,47.5],[81.5,47],[84,51.5],[83.5,58.5],[81,63.5],[77,64.5]],"baseDaOrelha":[77,64],"olhoExterno":[65.5,53],"olhoInterno":[55.5,53],"alturaDoOlho":2.75,"distanciaDaSobrancelha":6,"espessuraDaSobrancelha":1.1,"asaDoNariz":[54.3,65],"cantoDaBoca":[56.5,73.5],"labioDeCima":72.2,"labioDeBaixo":75.8,"anguloDaMandibula":[72.5,73.5],"queixo":[50,86.5],"submento":[50,92],"pescoco":[[58.5,82],[59,96],[60,104],[64,109],[75,113],[90,116.5],[101,121]],"alturasDoPescoco":[95.5,101,106.5],"meiasLargurasDoPescoco":[9.1,9.8,11.5],"cabelo":[[20.5,40],[21.5,28],[25,16],[34,8],[44,4],[56,4],[66,8],[75,16],[78.5,28],[79.5,40],[75.5,36],[73.5,28],[66,23.5],[58,24.5],[52,22.5],[45,24.5],[38,23.5],[30,27],[25.5,34]],"mechas":[[[52,22.5],[55,14],[62,8.5]],[[45,24.5],[46,15.5],[42,8]],[[58,24.5],[64,17],[70.5,13.5]]],"dobraDaPalpebra":false,"corDosLabios":0.6},"bebeMenina":{"contorno":[[50,25],[62,26],[71,31.5],[76.2,41],[77.5,51.5],[77.1,63],[74.9,73.5],[70.2,82.3],[62.9,88.5],[55.2,91.6],[50,92]],"orelha":[[75.8,57.6],[79.2,57.1],[81,61.1],[80.5,66.8],[78.4,70.8],[75.4,71.2]],"baseDaOrelha":[75.4,70.8],"olhoExterno":[62,59],"olhoInterno":[54.7,59],"alturaDoOlho":2.7,"distanciaDaSobrancelha":5.7,"espessuraDaSobrancelha":0.7,"asaDoNariz":[52.8,68.2],"cantoDaBoca":[54.3,77],"labioDeCima":75.8,"labioDeBaixo":79.2,"anguloDaMandibula":[71.5,80.1],"queixo":[50,88.9],"submento":[50,94.5],"pescoco":[[59.5,88],[60.5,97],[62.5,101],[67.5,104.5],[78,108.5],[92,112],[101,121]],"alturasDoPescoco":[97.5,101,104.5],"meiasLargurasDoPescoco":[10.6,12,14],"corDaSobrancelha":0.4,"dobraDaPalpebra":false,"topete":true,"laco":true,"claviculas":false,"dobraNoPescoco":true},"bebeMenino":{"contorno":[[50,25],[62,26],[71,31.5],[76.2,41],[77.5,51.5],[77.1,63],[74.9,73.5],[70.2,82.3],[62.9,88.5],[55.2,91.6],[50,92]],"orelha":[[75.8,57.6],[79.2,57.1],[81,61.1],[80.5,66.8],[78.4,70.8],[75.4,71.2]],"baseDaOrelha":[75.4,70.8],"olhoExterno":[62,59],"olhoInterno":[54.7,59],"alturaDoOlho":2.7,"distanciaDaSobrancelha":5.7,"espessuraDaSobrancelha":0.7,"asaDoNariz":[52.8,68.2],"cantoDaBoca":[54.3,77],"labioDeCima":75.8,"labioDeBaixo":79.2,"anguloDaMandibula":[71.5,80.1],"queixo":[50,88.9],"submento":[50,94.5],"pescoco":[[59.5,88],[60.5,97],[62.5,101],[67.5,104.5],[78,108.5],[92,112],[101,121]],"alturasDoPescoco":[97.5,101,104.5],"meiasLargurasDoPescoco":[10.6,12,14],"corDaSobrancelha":0.4,"corDosLabios":0.8,"dobraDaPalpebra":false,"topete":true,"claviculas":false,"dobraNoPescoco":true}},"cabeca":[{"n":1,"c":"mandibula_olho_externo","curto":"Mandíbula → canto externo do olho","longo":"Ângulo da mandíbula ao canto externo do olho","dois":true,"pescoco":false,"fem":false,"grau":false},{"n":2,"c":"mandibula_olho_interno","curto":"Mandíbula → canto interno do olho","longo":"Ângulo da mandíbula ao canto interno do olho","dois":true,"pescoco":false,"fem":false,"grau":false},{"n":3,"c":"mandibula_mandibula","curto":"Mandíbula a mandíbula, pela boca","longo":"De um ângulo da mandíbula ao outro, passando entre os lábios","dois":false,"pescoco":false,"fem":false,"grau":false},{"n":4,"c":"orelha_orelha_labio","curto":"Orelha a orelha, acima do lábio","longo":"Da base de uma orelha à outra, passando acima do lábio de cima","dois":false,"pescoco":false,"fem":false,"grau":false},{"n":5,"c":"orelha_queixo","curto":"Orelha → queixo","longo":"Base da orelha ao queixo","dois":true,"pescoco":false,"fem":false,"grau":false},{"n":6,"c":"orelha_boca","curto":"Orelha → canto da boca","longo":"Base da orelha ao canto da boca","dois":true,"pescoco":false,"fem":false,"grau":false},{"n":7,"c":"orelha_orelha_queixo","curto":"Orelha a orelha, sob o queixo","longo":"Da base de uma orelha à outra, passando por baixo do queixo","dois":false,"pescoco":false,"fem":false,"grau":false},{"n":8,"c":"queixo_olho_externo","curto":"Queixo → canto externo do olho","longo":"Queixo ao canto externo do olho","dois":true,"pescoco":false,"fem":false,"grau":false},{"n":9,"c":"queixo_mandibula","curto":"Queixo → ângulo da mandíbula","longo":"Queixo ao ângulo da mandíbula","dois":true,"pescoco":false,"fem":false,"grau":false},{"n":10,"c":"queixo_nariz","curto":"Queixo → asa do nariz","longo":"Queixo à asa do nariz","dois":true,"pescoco":false,"fem":false,"grau":false},{"n":11,"c":"pescoco_alto","curto":"Pescoço, no alto","longo":"Volta do pescoço no alto, logo abaixo da mandíbula","dois":false,"pescoco":true,"fem":false,"grau":false},{"n":12,"c":"pescoco_meio","curto":"Pescoço, no meio","longo":"Volta do pescoço no meio, entre o alto e a base","dois":false,"pescoco":true,"fem":false,"grau":false},{"n":13,"c":"pescoco_base","curto":"Pescoço, na base","longo":"Volta do pescoço na base, na altura das clavículas","dois":false,"pescoco":true,"fem":false,"grau":false}],"tronco":[{"c":"torax_axilar","rotulo":"Axilar","longo":"Tórax superior (linha axilar)","parte":"torax","t":0.2},{"c":"torax_xifoide","rotulo":"Xifoide","longo":"Tórax inferior (linha xifoide)","parte":"torax","t":0.38},{"c":"cintura_escavada","rotulo":"Cintura","longo":"Cintura escavada","parte":"abdomen","t":0.49},{"c":"abdomen_umbigo","rotulo":"Umbigo","longo":"Circunferência abdominal (linha do umbigo)","parte":"abdomen","t":0.62},{"c":"cintura_baixa","rotulo":"Cintura baixa","longo":"Cintura baixa (crista ilíaca)","parte":"abdomen","t":0.75}],"genital":[{"n":1,"c":"penis_base","curto":"Pênis, na base","longo":"Circunferência do pênis na base","dois":false,"pescoco":false,"fem":false,"grau":false},{"n":2,"c":"penis_meio","curto":"Pênis, no meio","longo":"Circunferência do pênis no meio","dois":false,"pescoco":false,"fem":false,"grau":false},{"n":3,"c":"penis_ponta","curto":"Pênis, na ponta","longo":"Circunferência do pênis na ponta","dois":false,"pescoco":false,"fem":false,"grau":false},{"n":4,"c":"escroto_comprimento","curto":"Bolsa escrotal, da base à ponta","longo":"Maior diâmetro da bolsa escrotal, da base à ponta","dois":false,"pescoco":false,"fem":false,"grau":false},{"n":5,"c":"escroto_largura","curto":"Bolsa escrotal, de lado a lado","longo":"Maior diâmetro da bolsa escrotal, de um lado ao outro","dois":false,"pescoco":false,"fem":false,"grau":false},{"n":1,"c":"labio_espessura","curto":"Grande lábio, espessura","longo":"Espessura do grande lábio","dois":true,"pescoco":false,"fem":true,"grau":false},{"n":2,"c":"labio_largura","curto":"Grande lábio, largura","longo":"Largura do grande lábio","dois":true,"pescoco":false,"fem":true,"grau":false},{"n":3,"c":"labios_grau","curto":"Estadiamento","longo":"Estadiamento visual (grau 1, 2 ou 3)","dois":false,"pescoco":false,"fem":true,"grau":true}]};

  var NS = 'http://www.w3.org/2000/svg';
  var PELE = '#EFEAFB', CONTORNO = '#B3AACF', GUIA = '#DCD7E8', FAIXA = '#CCC4E4', AZUL = '#4F93DE', INDIGO = '#5B6BD6';
  var REFERENCIA = 0.855, UNIDADE_MAX = 132, TOPO = 56, VAO_DA_PONTA = 30;
  var contador = 0;

  function s(tag, atributos, texto) {
    var n = document.createElementNS(NS, tag);
    Object.keys(atributos).forEach(function (k) { n.setAttribute(k, atributos[k]); });
    if (texto !== undefined) n.textContent = texto;
    return n;
  }

  function larguras(sil, y) {
    var c = sil.contorno;
    if (y <= c[0][0]) return [c[0][1], c[0][2]];
    for (var i = 1; i < c.length; i++) {
      if (y <= c[i][0]) {
        var t = (y - c[i - 1][0]) / (c[i][0] - c[i - 1][0]);
        return [c[i - 1][1] + (c[i][1] - c[i - 1][1]) * t, c[i - 1][2] + (c[i][2] - c[i - 1][2]) * t];
      }
    }
    var u = c[c.length - 1];
    return [u[1], u[2]];
  }

  // Catmull-Rom em Bézier cúbica, como o `_suave` do app.
  function curva(p, aberta) {
    var d = 'M' + p[0][0].toFixed(2) + ' ' + p[0][1].toFixed(2);
    for (var i = 0; i < p.length - 1; i++) {
      var a = p[Math.max(i - 1, 0)], b = p[i], c = p[i + 1], e = p[Math.min(i + 2, p.length - 1)];
      d += ' C' + (b[0] + (c[0] - a[0]) / 6).toFixed(2) + ' ' + (b[1] + (c[1] - a[1]) / 6).toFixed(2)
        + ' ' + (c[0] - (e[0] - b[0]) / 6).toFixed(2) + ' ' + (c[1] - (e[1] - b[1]) / 6).toFixed(2)
        + ' ' + c[0].toFixed(2) + ' ' + c[1].toFixed(2);
    }
    return aberta ? d : d + ' Z';
  }

  function arco(cx, cy, l, a, ini, varre) {
    var rx = l / 2, ry = a / 2;
    var x0 = cx + rx * Math.cos(ini), y0 = cy + ry * Math.sin(ini);
    var x1 = cx + rx * Math.cos(ini + varre), y1 = cy + ry * Math.sin(ini + varre);
    return 'M' + x0.toFixed(2) + ' ' + y0.toFixed(2) + ' A' + rx.toFixed(2) + ' ' + ry.toFixed(2) + ' 0 0 1 ' + x1.toFixed(2) + ' ' + y1.toFixed(2);
  }

  function regua(silhueta, intervaloCm, pontos) {
    var braco = silhueta.indexOf('braco') === 0;
    var adulto = silhueta.indexOf('adulto') > 0;
    var passos = pontos.length - 2;
    var compacta = !adulto || passos > 7;
    var passo = compacta ? 26 : 32.3;
    var dedos = braco ? 26 : 18;
    var altura = TOPO + passos * passo + VAO_DA_PONTA + dedos;
    var yRef = altura - dedos - VAO_DA_PONTA;
    return {
      altura: altura,
      visor: compacta ? 24 : 28,
      yRef: yRef,
      y: function (p) {
        if (p === 'pe' || p === 'mao') return altura - dedos;
        if (p === 'tornozelo' || p === 'punho') return yRef;
        return yRef - parseInt(p, 10) / intervaloCm * passo;
      }
    };
  }

  function rotuloDoPonto(p) {
    return { pe: 'Pé', tornozelo: 'Tornozelo', mao: 'Mão', punho: 'Punho' }[p] || (parseInt(p, 10) + ' cm');
  }

  // opcoes: { silhueta, direita, intervaloCm, pontos, valores }
  // Devolve o elemento; os campos têm `name` igual ao código do ponto.
  function medidor(opcoes) {
    var sil = SILHUETAS[opcoes.silhueta];
    var lado = opcoes.direita ? 1 : -1;
    var r = regua(opcoes.silhueta, opcoes.intervaloCm, opcoes.pontos);
    var id = 'lympha-membro-' + (++contador);

    var caixa = document.createElement('div');
    caixa.className = 'medidor';
    caixa.style.height = r.altura + 'px';
    var fundo = document.createElement('div');
    fundo.className = 'medidor-desenho';
    caixa.appendChild(fundo);

    var entradas = {};
    // De cima para baixo, como na tela: é a ordem do Tab e do Enter.
    var ordem = opcoes.pontos.slice().sort(function (a, b) { return r.y(a) - r.y(b); });
    ordem.forEach(function (p) {
      var visor = document.createElement('label');
      visor.className = 'visor';
      visor.style.top = (r.y(p) - r.visor / 2) + 'px';
      visor.style.height = r.visor + 'px';
      var input = document.createElement('input');
      input.name = p;
      input.inputMode = 'decimal';
      input.autocomplete = 'off';
      input.placeholder = '0,0';
      input.setAttribute('aria-label', rotuloDoPonto(p) + ', em centímetros');
      var v = opcoes.valores && opcoes.valores[p];
      if (v !== undefined && v !== null) input.value = String(v).replace('.', ',');
      var cm = document.createElement('span');
      cm.textContent = 'cm';
      visor.appendChild(input);
      visor.appendChild(cm);
      caixa.appendChild(visor);
      entradas[p] = input;
      input.addEventListener('focus', function () { atual = p; desenhar(true); input.select(); });
      input.addEventListener('input', function () { desenhar(true); });
      input.addEventListener('keydown', function (ev) {
        if (ev.key !== 'Enter') return;
        // Enter passa ao ponto seguinte, para não gravar a medição pela metade.
        ev.preventDefault();
        var prox = ordem[ordem.indexOf(p) + 1];
        if (prox) entradas[prox].focus();
      });
    });

    var atual = entradas.tornozelo ? 'tornozelo' : 'punho';
    var ultimaLargura = 0;

    function desenhar(forcar) {
      var w = caixa.clientWidth;
      if (!w || (!forcar && w === ultimaLargura)) return;
      ultimaLargura = w;
      fundo.textContent = '';

      var H = r.altura;
      var estreito = w < 400;
      var col = estreito ? 62 : 84;
      var larguraVisor = estreito ? 92 : 124;
      caixa.style.setProperty('--visor', larguraVisor + 'px');
      var esq = col + 8, dir = w - larguraVisor - 8;
      var inicioGuia = col + 4, fimGuia = w - larguraVisor - 4;

      var fora = 0, dentro = 0;
      sil.contorno.forEach(function (c) { fora = Math.max(fora, c[1]); dentro = Math.min(dentro, c[2]); });
      var unidade = Math.min(UNIDADE_MAX, (dir - esq) / (fora - dentro));
      var eixo = (esq + dir) / 2 - lado * ((fora + dentro) / 2) * unidade;
      var refTela = r.yRef / H;
      function naAltura(y) { return y <= REFERENCIA ? y / REFERENCIA * refTela : refTela + (y - REFERENCIA) / (1 - REFERENCIA) * (1 - refTela); }
      function naSilhueta(y) { return y <= refTela ? y / refTela * REFERENCIA : REFERENCIA + (y - refTela) / (1 - refTela) * (1 - REFERENCIA); }
      function tela(y, x) { return [eixo + lado * x * unidade, 1 + naAltura(y) * (H - 2)]; }

      var svg = s('svg', { width: w, height: H, viewBox: '0 0 ' + w + ' ' + H, 'aria-hidden': 'true' });
      var defs = s('defs', {});
      [['pele', PELE], ['linha', CONTORNO]].forEach(function (par) {
        var g = s('linearGradient', { id: id + par[0], gradientUnits: 'userSpaceOnUse', x1: 0, y1: 0, x2: 0, y2: H });
        g.appendChild(s('stop', { offset: 0, 'stop-color': par[1], 'stop-opacity': 0 }));
        g.appendChild(s('stop', { offset: 0.08, 'stop-color': par[1] }));
        defs.appendChild(g);
      });

      var u = sil.contorno[sil.contorno.length - 1];
      var volta = sil.contorno.map(function (c) { return tela(c[0], c[1]); });
      volta.push(tela(0.997, u[1] * 0.5), tela(1, (u[1] + u[2]) * 0.2), tela(0.997, u[2] * 0.6));
      sil.contorno.slice().reverse().forEach(function (c) { volta.push(tela(c[0], c[2])); });
      var caminho = curva(volta);
      var recorte = s('clipPath', { id: id + 'recorte' });
      recorte.appendChild(s('path', { d: caminho }));
      defs.appendChild(recorte);
      svg.appendChild(defs);

      function estado(p) {
        if (p === atual) return 'selecionado';
        return entradas[p].value.trim() ? 'preenchido' : 'vazio';
      }

      opcoes.pontos.forEach(function (p) {
        var e = estado(p), y = r.y(p);
        svg.appendChild(s('line', {
          x1: inicioGuia, x2: fimGuia, y1: y, y2: y, 'stroke-dasharray': '3 3',
          'stroke-width': e === 'selecionado' ? 1.4 : 1,
          stroke: e === 'selecionado' ? INDIGO : e === 'preenchido' ? AZUL : GUIA,
          'stroke-opacity': e === 'preenchido' ? 0.45 : 1
        }));
        svg.appendChild(s('text', {
          x: col, y: y + 4, 'text-anchor': 'end', 'font-size': estreito ? 12 : 13.5,
          'font-weight': e === 'selecionado' ? 800 : 600,
          fill: e === 'selecionado' ? INDIGO : '#6E7191'
        }, rotuloDoPonto(p)));
      });

      svg.appendChild(s('path', { d: caminho, fill: 'url(#' + id + 'pele)' }));
      svg.appendChild(s('path', { d: caminho, fill: 'none', stroke: 'url(#' + id + 'linha)', 'stroke-width': 1.6, 'stroke-linejoin': 'round' }));

      // Joelho ou cotovelo, dobrinhas, dedos e polegar, em traço leve.
      var detalhes = s('g', { fill: 'none', stroke: CONTORNO, 'stroke-opacity': 0.7, 'stroke-width': 1.2, 'stroke-linecap': 'round' });
      var nd = larguras(sil, sil.alturaArt);
      var cd = tela(sil.alturaArt, (nd[0] + nd[1]) / 2 + 0.005);
      var ld = sil.larguraArt * unidade;
      if (sil.articulacao === 'joelho') {
        detalhes.appendChild(s('path', { d: arco(cd[0], cd[1], ld, ld * 1.25, Math.PI * 0.2, Math.PI * 0.6) }));
        detalhes.appendChild(s('path', { d: arco(cd[0], cd[1], ld, ld * 1.25, Math.PI * 1.3, Math.PI * 0.4) }));
      } else {
        detalhes.appendChild(s('path', { d: arco(cd[0], cd[1], ld, ld * (sil.articulacao === 'cotovelo' ? 0.45 : 0.6), Math.PI * 0.15, Math.PI * 0.7) }));
      }
      sil.dobras.forEach(function (yd) {
        var l = larguras(sil, yd), entrada = (l[0] - l[1]) * 0.16;
        [[l[0], -1], [l[1], 1]].forEach(function (b) {
          var a = tela(yd, b[0] + b[1] * 0.01), m = tela(yd + 0.008, b[0] + b[1] * entrada * 0.55), f = tela(yd + 0.003, b[0] + b[1] * entrada);
          detalhes.appendChild(s('path', { d: 'M' + a[0] + ' ' + a[1] + ' Q' + m[0] + ' ' + m[1] + ' ' + f[0] + ' ' + f[1] }));
        });
      });
      var np = larguras(sil, 0.965), cp = (np[0] + np[1]) / 2, lp = np[0] - np[1];
      sil.dedos.forEach(function (fr) {
        var dedo = cp + fr * lp, a = tela(sil.inicioDedos, dedo), b = tela(0.995, cp + (dedo - cp) * 0.95);
        detalhes.appendChild(s('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1] }));
      });
      if (sil.polegar) {
        var a = tela(0.895, larguras(sil, 0.895)[0] - 0.05), b = tela(0.95, larguras(sil, 0.95)[0] - 0.035);
        detalhes.appendChild(s('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1] }));
      }
      svg.appendChild(detalhes);

      // A fita: faixa recortada pelo contorno, como enrolada no membro.
      var fitas = s('g', { 'clip-path': 'url(#' + id + 'recorte)' });
      opcoes.pontos.forEach(function (p) {
        var e = estado(p), esp = e === 'selecionado' ? 3.4 : e === 'preenchido' ? 2.6 : 1.6;
        fitas.appendChild(s('rect', {
          x: 0, width: w, y: r.y(p) - esp / 2, height: esp,
          fill: e === 'selecionado' ? INDIGO : e === 'preenchido' ? AZUL : FAIXA,
          'fill-opacity': e === 'preenchido' ? 0.75 : 1
        }));
      });
      svg.appendChild(fitas);

      opcoes.pontos.forEach(function (p) {
        var e = estado(p), y = r.y(p), l = larguras(sil, naSilhueta(y / H));
        var cx = eixo + (opcoes.direita ? l[0] : -l[1]) * unidade;
        if (e === 'vazio') svg.appendChild(s('circle', { cx: cx, cy: y, r: 3, fill: '#fff', stroke: FAIXA, 'stroke-width': 1.2 }));
        else if (e === 'preenchido') svg.appendChild(s('circle', { cx: cx, cy: y, r: 3.2, fill: AZUL }));
        else {
          svg.appendChild(s('circle', { cx: cx, cy: y, r: 5.5, fill: '#fff' }));
          svg.appendChild(s('circle', { cx: cx, cy: y, r: 4.2, fill: INDIGO }));
        }
      });
      fundo.appendChild(svg);
    }

    // Clicar no desenho escolhe o ponto mais perto.
    fundo.addEventListener('click', function (ev) {
      var y = ev.clientY - fundo.getBoundingClientRect().top, perto = opcoes.pontos[0];
      opcoes.pontos.forEach(function (p) { if (Math.abs(r.y(p) - y) < Math.abs(r.y(perto) - y)) perto = p; });
      entradas[perto].focus();
    });

    if (window.ResizeObserver) new ResizeObserver(function () { desenhar(false); }).observe(caixa);
    else requestAnimationFrame(function () { desenhar(true); });
    caixa.focar = function () { if (entradas[atual]) entradas[atual].focus(); };
    return caixa;
  }

  // ---------- os nomes de cada medida, na ordem do protocolo

  var PONTOS = {};
  var ordemGeral = 0;
  function registrar(c, rotulo, longo, extra) {
    PONTOS[c] = Object.assign({ rotulo: rotulo, longo: longo, ordem: ordemGeral++ }, extra);
  }
  [DADOS.cabeca, DADOS.genital].forEach(function (lista) {
    lista.forEach(function (m) {
      if (m.dois) {
        registrar(m.c + '_d', m.n + ' D', m.n + '. ' + m.longo + ', lado direito', { medida: m });
        registrar(m.c + '_e', m.n + ' E', m.n + '. ' + m.longo + ', lado esquerdo', { medida: m });
      } else {
        registrar(m.c, String(m.n), m.n + '. ' + m.longo, { medida: m });
      }
    });
  });
  DADOS.tronco.forEach(function (m) { registrar(m.c, m.rotulo, m.longo, { tronco: m }); });

  var NOME_DAS_FORMAS = {
    adulto_f: 'mulher', adulto_m: 'homem', crianca_f: 'menina',
    crianca_m: 'menino', bebe_f: 'bebeMenina', bebe_m: 'bebeMenino'
  };

  function formaDe(silhueta) {
    return NOME_DAS_FORMAS[silhueta.split('_').slice(1).join('_')];
  }

  // ---------- peças comuns

  function t(cor, largura, opacidade) {
    var a = { fill: 'none', stroke: cor, 'stroke-width': largura, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
    if (opacidade !== undefined) a['stroke-opacity'] = opacidade;
    return a;
  }

  function comAtributos(base, extra) { return Object.assign({}, base, extra); }

  function criarVisor(codigo, valores, aoFocar, aoDigitar, aoEnter) {
    var visor = document.createElement('label');
    visor.className = 'visor';
    var input = document.createElement('input');
    input.name = codigo;
    input.inputMode = 'decimal';
    input.autocomplete = 'off';
    input.placeholder = '0,0';
    input.setAttribute('aria-label', (PONTOS[codigo] ? PONTOS[codigo].longo : codigo) + ', em centímetros');
    var v = valores && valores[codigo];
    if (v !== undefined && v !== null) input.value = String(v).replace('.', ',');
    var cm = document.createElement('span');
    cm.textContent = 'cm';
    visor.appendChild(input);
    visor.appendChild(cm);
    input.addEventListener('focus', function () { aoFocar(codigo); input.select(); });
    input.addEventListener('input', aoDigitar);
    input.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Enter') return;
      // Enter passa ao ponto seguinte, para não gravar a medição pela metade.
      ev.preventDefault();
      aoEnter(codigo);
    });
    return { visor: visor, input: input };
  }

  function etiqueta(svg, cx, cy, texto) {
    var l = texto.length * 6.2 + 12;
    svg.appendChild(s('rect', { x: cx - l / 2, y: cy - 9, width: l, height: 18, rx: 9, fill: INDIGO }));
    svg.appendChild(s('text', { x: cx, y: cy + 4, 'text-anchor': 'middle', 'font-size': 10.5, 'font-weight': 700, fill: '#fff' }, texto));
  }

  function polilinha(l) {
    return l.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(2) + ' ' + p[1].toFixed(2); }).join(' ');
  }

  function meioDaLinha(l) {
    var total = 0, i;
    for (i = 0; i < l.length - 1; i++) total += Math.hypot(l[i + 1][0] - l[i][0], l[i + 1][1] - l[i][1]);
    var falta = total / 2;
    for (i = 0; i < l.length - 1; i++) {
      var trecho = Math.hypot(l[i + 1][0] - l[i][0], l[i + 1][1] - l[i][1]);
      if (trecho > 0 && trecho >= falta) {
        var f = falta / trecho;
        return [l[i][0] + (l[i + 1][0] - l[i][0]) * f, l[i][1] + (l[i + 1][1] - l[i][1]) * f];
      }
      falta -= trecho;
    }
    return l[l.length - 1];
  }

  // As linhas das medidas: as outras primeiro; por cima a escolhida, com as
  // pontas e o número.
  function pintarLinhas(svg, linhas, estado, cores) {
    var escolhido = null;
    Object.keys(linhas).forEach(function (c) {
      var e = estado(c);
      if (e === 'selecionado') { escolhido = c; return; }
      var cheia = e === 'preenchido';
      svg.appendChild(s('path', comAtributos(t(cheia ? AZUL : cores.vazio, cheia ? cores.cheia : cores.fina, cheia ? 0.8 : 1), { d: polilinha(linhas[c]) })));
    });
    if (!escolhido) return;
    var l = linhas[escolhido], d = polilinha(l);
    svg.appendChild(s('path', comAtributos(t('#fff', 6, 0.85), { d: d })));
    svg.appendChild(s('path', comAtributos(t(INDIGO, 3), { d: d })));
    [l[0], l[l.length - 1]].forEach(function (p) {
      svg.appendChild(s('circle', { cx: p[0], cy: p[1], r: 4.5, fill: '#fff' }));
      svg.appendChild(s('circle', { cx: p[0], cy: p[1], r: 3.2, fill: INDIGO }));
    });
    return { codigo: escolhido, linha: l };
  }

  function distanciaAoSegmento(x, y, a, b) {
    var dx = b[0] - a[0], dy = b[1] - a[1], q = dx * dx + dy * dy;
    if (!q) return Math.hypot(x - a[0], y - a[1]);
    var k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / q));
    return Math.hypot(x - (a[0] + dx * k), y - (a[1] + dy * k));
  }

  function maisPerto(linhas, x, y) {
    var melhor = null, menor = 22;
    Object.keys(linhas).forEach(function (c) {
      for (var i = 0; i < linhas[c].length - 1; i++) {
        var d = distanciaAoSegmento(x, y, linhas[c][i], linhas[c][i + 1]);
        if (d < menor) { menor = d; melhor = c; }
      }
    });
    return melhor;
  }

  // ---------- tronco (tórax e abdômen)

  function medidorDoTronco(opcoes) {
    var parte = opcoes.silhueta.indexOf('torax') === 0 ? 'torax' : 'abdomen';
    var forma = DADOS.formas[formaDe(opcoes.silhueta)];
    var trecho = parte === 'torax' ? [-0.12, 0.46] : [0.40, 0.98];
    var TOPO_T = 34, BASE_T = 6, PX = 440, VISOR = 28;
    var H = TOPO_T + (trecho[1] - trecho[0]) * PX + BASE_T;
    function yDoT(v) { return TOPO_T + (v - trecho[0]) * PX; }
    function yDe(c) { return yDoT(PONTOS[c].tronco.t); }
    var id = 'lympha-tronco-' + (++contador);
    var SOMBRA = '#DCD3F0', G_VAZIA = '#D5CFE4', F_VAZIA = '#C4BBDF';

    var caixa = document.createElement('div');
    caixa.className = 'medidor';
    caixa.style.height = H + 'px';
    caixa.style.setProperty('--visor', '106px');
    var fundo = document.createElement('div');
    fundo.className = 'medidor-desenho';
    caixa.appendChild(fundo);

    var atual = opcoes.pontos[0], entradas = {}, largura = 0;
    opcoes.pontos.forEach(function (c, i) {
      var v = criarVisor(c, opcoes.valores, function (p) { atual = p; desenhar(true); }, function () { desenhar(true); }, function () {
        var prox = opcoes.pontos[i + 1];
        if (prox) entradas[prox].focus();
      });
      v.visor.style.top = (yDe(c) - VISOR / 2) + 'px';
      v.visor.style.height = VISOR + 'px';
      caixa.appendChild(v.visor);
      entradas[c] = v.input;
    });

    function estado(c) {
      if (c === atual) return 'selecionado';
      return entradas[c].value.trim() ? 'preenchido' : 'vazio';
    }

    function desenhar(forcar) {
      var w = caixa.clientWidth;
      if (!w || (!forcar && w === largura)) return;
      largura = w;
      fundo.textContent = '';
      var unidade = Math.min(w, 400), centro = w / 2;
      var col = Math.max(w * 0.16, 84), inicioGuia = col + 2, fimGuia = w - 106;
      function T(v, x) { return [centro + x * unidade, yDoT(v)]; }
      function linha(pts, lado) { return curva(pts.map(function (p) { return T(p[0], p[1] * (lado || 1)); }), true); }

      var svg = s('svg', { width: w, height: H, viewBox: '0 0 ' + w + ' ' + H, 'aria-hidden': 'true' });
      var defs = s('defs', {});
      svg.appendChild(defs);

      function degradeV(nome, paradas) {
        var g = s('linearGradient', { id: id + nome, gradientUnits: 'userSpaceOnUse', x1: 0, y1: 0, x2: 0, y2: H });
        paradas.forEach(function (p) { g.appendChild(s('stop', { offset: p[0], 'stop-color': p[1] })); });
        defs.appendChild(g);
        var m = s('mask', { id: id + nome + 'm', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: w, height: H });
        m.appendChild(s('rect', { x: 0, y: 0, width: w, height: H, fill: 'url(#' + id + nome + ')' }));
        defs.appendChild(m);
      }
      degradeV('corpo', [[0, '#000'], [0.12, '#fff'], [0.90, '#fff'], [1, '#000']]);

      var camada = s('g', { mask: 'url(#' + id + 'corpom)' });
      var fimDoBraco = forma.braco[forma.braco.length - 1][0];
      var de = Math.min(0.99, yDoT(fimDoBraco - 0.10) / H), ate = Math.min(1, Math.max(de + 0.005, yDoT(fimDoBraco) / H));
      degradeV('braco', [[0, '#fff'], [de, '#fff'], [ate, '#000'], [1, '#000']]);

      [1, -1].forEach(function (lado, n) {
        var pts = forma.braco.map(function (b) { return T(b[0], b[1] * lado); })
          .concat(forma.braco.slice().reverse().map(function (b) { return T(b[0], b[2] * lado); }));
        var nome = id + 'pb' + n;
        var g = s('linearGradient', { id: nome, x1: lado > 0 ? 0 : 1, x2: lado > 0 ? 1 : 0, y1: 0, y2: 0 });
        [[0, PELE], [0.45, PELE], [1, SOMBRA]].forEach(function (p) { g.appendChild(s('stop', { offset: p[0], 'stop-color': p[1] })); });
        defs.appendChild(g);
        var d = curva(pts);
        var grupo = s('g', { mask: 'url(#' + id + 'bracom)' });
        grupo.appendChild(s('path', { d: d, fill: 'url(#' + nome + ')' }));
        grupo.appendChild(s('path', comAtributos(t(CONTORNO, 1.5), { d: d })));
        camada.appendChild(grupo);
      });

      var sil = [[forma.corpo[0][0] - 0.12, forma.corpo[0][1]]].concat(forma.corpo, [[forma.corpo[forma.corpo.length - 1][0] + 0.12, forma.corpo[forma.corpo.length - 1][1]]]);
      var corpo = curva(sil.map(function (p) { return T(p[0], p[1]); }).concat(sil.slice().reverse().map(function (p) { return T(p[0], -p[1]); })));
      var metade = Math.max.apply(null, forma.corpo.map(function (p) { return p[1]; })) * unidade;
      var gc = s('linearGradient', { id: id + 'pc', gradientUnits: 'userSpaceOnUse', x1: centro - metade, x2: centro + metade, y1: 0, y2: 0 });
      [[0, SOMBRA], [0.24, PELE], [0.76, PELE], [1, SOMBRA]].forEach(function (p) { gc.appendChild(s('stop', { offset: p[0], 'stop-color': p[1] })); });
      defs.appendChild(gc);
      camada.appendChild(s('path', { d: corpo, fill: 'url(#' + id + 'pc)' }));
      camada.appendChild(s('path', comAtributos(t(CONTORNO, 1.5), { d: corpo })));

      var forte = t(CONTORNO, 1.4, 0.85), leve = t(CONTORNO, 1.2, 0.45);
      function traco(d, estilo) { camada.appendChild(s('path', comAtributos(estilo, { d: d }))); }
      var f = forma;
      var flag = function (n, padrao) { return f[n] === undefined ? padrao : f[n]; };
      [1, -1].forEach(function (lado) {
        if (flag('musculosDoPescoco', true)) traco(linha([[-0.20, 0.07], [-0.08, 0.05], [0.02, 0.016]], lado), leve);
        if (flag('claviculas', true)) traco(linha([[0.027, 0.025], [0.018, 0.11], [0.03, 0.20], [0.045, 0.27]], lado), forte);
        if (f.peitoral) traco(linha([[0.12, 0.02], [0.27, 0.05], [0.305, 0.17], [0.27, 0.30]], lado), forte);
        if (f.abdomenMarcado) [0.44, 0.52].forEach(function (v) { traco(linha([[v + 0.01, 0.02], [v, 0.08], [v + 0.012, 0.13]], lado), leve); });
        if (flag('costelas', true)) traco(linha([[0.41, 0.04], [0.46, 0.15], [0.50, 0.24]], lado), leve);
        if (f.virilha) traco(linha([[0.80, 0.25], [0.86, 0.17], [0.93, 0.09]], lado), leve);
      });
      if (f.abdomenMarcado) traco(linha([[0.36, 0], [0.48, 0], [0.58, 0]]), leve);

      if (f.sutia) {
        [1, -1].forEach(function (lado) {
          var a = T(0.235, 0.255 * lado), b = T(0.035, 0.225 * lado);
          camada.appendChild(s('line', comAtributos(t('#fff', 4.5), { x1: a[0], y1: a[1], x2: b[0], y2: b[1] })));
          camada.appendChild(s('line', comAtributos(t(CONTORNO, 1, 0.6), { x1: a[0], y1: a[1], x2: b[0], y2: b[1] })));
        });
        var bojo = curva([[0.27, -0.33], [0.235, -0.26], [0.215, -0.16], [0.245, -0.06], [0.285, 0], [0.245, 0.06], [0.215, 0.16], [0.235, 0.26], [0.27, 0.33], [0.36, 0.33], [0.395, 0.22], [0.40, 0.10], [0.385, 0], [0.40, -0.10], [0.395, -0.22], [0.36, -0.33]].map(function (p) { return T(p[0], p[1]); }));
        camada.appendChild(s('path', { d: bojo, fill: '#fff' }));
        traco(bojo, forte);
        [1, -1].forEach(function (lado) { traco(linha([[0.355, 0.05], [0.375, 0.16], [0.35, 0.28]], lado), t(CONTORNO, 1.1, 0.45)); });
      }

      var alturaUmbigo = DADOS.tronco.filter(function (m) { return m.c === 'abdomen_umbigo'; })[0].t;
      var u = T(alturaUmbigo, 0);
      camada.appendChild(s('ellipse', comAtributos(forte, { cx: u[0], cy: u[1], rx: f.umbigoGrande ? 3.5 : 2.5, ry: f.umbigoGrande ? 4.5 : 3.75 })));

      var recorte = s('clipPath', { id: id + 'rc' });
      recorte.appendChild(s('path', { d: corpo }));
      defs.appendChild(recorte);
      var fitas = s('g', { 'clip-path': 'url(#' + id + 'rc)' });
      opcoes.pontos.forEach(function (c) {
        var e = estado(c), esp = e === 'selecionado' ? 3.6 : e === 'preenchido' ? 2.8 : 1.8;
        fitas.appendChild(s('rect', {
          x: 0, width: w, y: yDe(c) - esp / 2, height: esp,
          fill: e === 'selecionado' ? INDIGO : e === 'preenchido' ? AZUL : F_VAZIA,
          'fill-opacity': e === 'preenchido' ? 0.8 : 1
        }));
      });
      camada.appendChild(fitas);
      svg.appendChild(camada);

      // A linha pontilhada só fora do tronco: do rótulo à fita e da fita ao visor.
      var fora = s('clipPath', { id: id + 'fora' });
      fora.appendChild(s('path', { d: 'M0 0H' + w + 'V' + H + 'H0Z ' + corpo, 'clip-rule': 'evenodd' }));
      defs.appendChild(fora);
      var guias = s('g', { 'clip-path': 'url(#' + id + 'fora)' });
      opcoes.pontos.forEach(function (c) {
        var e = estado(c), y = yDe(c);
        guias.appendChild(s('line', {
          x1: inicioGuia, x2: fimGuia, y1: y, y2: y, 'stroke-dasharray': '3 3',
          'stroke-width': e === 'selecionado' ? 1.5 : 1.1,
          stroke: e === 'selecionado' ? INDIGO : e === 'preenchido' ? AZUL : G_VAZIA,
          'stroke-opacity': e === 'preenchido' ? 0.55 : 1
        }));
      });
      svg.appendChild(guias);
      opcoes.pontos.forEach(function (c) {
        var e = estado(c);
        svg.appendChild(s('text', {
          x: col, y: yDe(c) + 4, 'text-anchor': 'end', 'font-size': 12.5,
          'font-weight': e === 'selecionado' ? 800 : 600, fill: e === 'selecionado' ? INDIGO : '#6E7191',
          stroke: '#fff', 'stroke-width': 3, 'paint-order': 'stroke'
        }, PONTOS[c].rotulo));
      });
      fundo.appendChild(svg);
    }

    fundo.addEventListener('click', function (ev) {
      var y = ev.clientY - fundo.getBoundingClientRect().top, perto = opcoes.pontos[0];
      opcoes.pontos.forEach(function (c) { if (Math.abs(yDe(c) - y) < Math.abs(yDe(perto) - y)) perto = c; });
      entradas[perto].focus();
    });
    if (window.ResizeObserver) new ResizeObserver(function () { desenhar(false); }).observe(caixa);
    else requestAnimationFrame(function () { desenhar(true); });
    caixa.focar = function () { entradas[atual].focus(); };
    return caixa;
  }

  // ---------- cabeça

  function linhasDaCabeca(r, T) {
    function E(p) { return [100 - p[0], p[1]]; }
    function reta(a, b) { return [T(a), T(b)]; }
    function bez(a, c, b, k) {
      var u = 1 - k;
      return [a[0] * u * u + c[0] * 2 * u * k + b[0] * k * k, a[1] * u * u + c[1] * 2 * u * k + b[1] * k * k];
    }
    function arqueada(a, m, b) {
      var c = [m[0] * 2 - (a[0] + b[0]) / 2, m[1] * 2 - (a[1] + b[1]) / 2], l = [];
      for (var i = 0; i <= 20; i++) l.push(T(bez(a, c, b, i / 20)));
      return l;
    }
    function volta(n) {
      var y = r.alturasDoPescoco[n], m = r.meiasLargurasDoPescoco[n];
      return arqueada([50 - m, y], [50, y + 3], [50 + m, y]);
    }
    var mand = r.anguloDaMandibula, or = r.baseDaOrelha, linhas = {};
    DADOS.cabeca.forEach(function (m) {
      (m.dois ? ['d', 'e'] : [null]).forEach(function (ladoC) {
        // De frente para quem olha: o lado direito da pessoa fica à esquerda.
        function L(p) { return ladoC === 'd' ? E(p) : p; }
        var c = ladoC ? m.c + '_' + ladoC : m.c, l;
        switch (m.c) {
          case 'mandibula_olho_externo': l = reta(L(mand), L(r.olhoExterno)); break;
          case 'mandibula_olho_interno': l = reta(L(mand), L(r.olhoInterno)); break;
          case 'mandibula_mandibula': l = arqueada(E(mand), [50, r.cantoDaBoca[1] + 0.5], mand); break;
          case 'orelha_orelha_labio': l = arqueada(E(or), [50, r.labioDeCima - 2.5], or); break;
          case 'orelha_queixo': l = reta(L(or), r.queixo); break;
          case 'orelha_boca': l = reta(L(or), L(r.cantoDaBoca)); break;
          case 'orelha_orelha_queixo': l = arqueada(E(or), r.submento, or); break;
          case 'queixo_olho_externo': l = reta(r.queixo, L(r.olhoExterno)); break;
          case 'queixo_mandibula': l = reta(r.queixo, L(mand)); break;
          case 'queixo_nariz': l = reta(r.queixo, L(r.asaDoNariz)); break;
          case 'pescoco_alto': l = volta(0); break;
          case 'pescoco_meio': l = volta(1); break;
          default: l = volta(2);
        }
        linhas[c] = l;
      });
    });
    return linhas;
  }

  function pintarCabeca(svg, w, H, r, estado, id) {
    var e = Math.min(w / 100, H / 120), ox = (w - 100 * e) / 2, oy = (H - 120 * e) / 2;
    var COR = { forte: '#978CC0', cabelo: '#DDD5EE', iris: '#9086B8', pupila: '#625889', labios: '#E3DAF1', vazio: '#CDC5E3', laco: '#E0BCD0' };
    function T(p) { return [ox + p[0] * e, oy + p[1] * e]; }
    function E(p) { return [100 - p[0], p[1]]; }
    function mais(p, x, y) { return [p[0] + x, p[1] + y]; }
    function F(pts) { return curva(pts.map(T)); }
    function A(pts) { return curva(pts.map(T), true); }
    var contorno = t(CONTORNO, 1.4), detalhe = t(CONTORNO, 1.1, 0.55);
    var g = s('g', {});
    svg.appendChild(g);
    function p(d, a) { g.appendChild(s('path', comAtributos(a, { d: d }))); }
    function preencher(d, cor) { p(d, { fill: cor }); p(d, contorno); }
    function circ(c, raio, a) { var k = T(c); g.appendChild(s('circle', comAtributos(a, { cx: k[0], cy: k[1], r: raio }))); }
    function reta(a, b, estilo) { var x = T(a), y = T(b); g.appendChild(s('line', comAtributos(estilo, { x1: x[0], y1: x[1], x2: y[0], y2: y[1] }))); }
    function quad(a, c, b) { var x = T(a), k = T(c), y = T(b); return 'M' + x[0] + ' ' + x[1] + ' Q' + k[0] + ' ' + k[1] + ' ' + y[0] + ' ' + y[1]; }

    preencher(F(r.pescoco.slice().reverse().map(E).concat(r.pescoco)), PELE);
    p(F([[50 - r.meiasLargurasDoPescoco[0], r.queixo[1] - 6], [50, r.submento[1] + 2.5], [50 + r.meiasLargurasDoPescoco[0], r.queixo[1] - 6]]), { fill: CONTORNO, 'fill-opacity': 0.16 });

    var base = r.alturasDoPescoco[2];
    [true, false].forEach(function (dir) {
      function lado(l) { return dir ? l : l.map(E); }
      if (r.musculosDoPescoco) p(A(lado([[59, r.queixo[1] + 1], [56.5, (r.queixo[1] + base) / 2 + 1], [52.8, base - 0.5]])), detalhe);
      if (r.claviculas !== false) p(A(lado([[52.5, base + 3], [60, base + 3.6], [70, base + 3.3], [79, base + 5.2]])), detalhe);
    });

    if (r.raboDeCavalo) {
      (r.xuxinhas ? [true, false] : [true]).forEach(function (dir) {
        function lado(l) { return dir ? l : l.map(E); }
        preencher(F(lado(r.raboDeCavalo)), COR.cabelo);
        (r.fiosDoRabo || []).forEach(function (fio) { p(A(lado(fio)), detalhe); });
        if (r.elasticoDoRabo) reta(dir ? r.elasticoDoRabo[0] : E(r.elasticoDoRabo[0]), dir ? r.elasticoDoRabo[1] : E(r.elasticoDoRabo[1]), t(COR.forte, 2.4, 0.85));
      });
    }

    var dobra = [mais(r.orelha[1], -0.8, 2.2), mais(r.orelha[2], -2.2, 1.2), mais(r.orelha[3], -2.4, 0), mais(r.orelha[4], -1.8, -2)];
    [true, false].forEach(function (dir) {
      preencher(F(dir ? r.orelha : r.orelha.map(E)), PELE);
      p(A(dir ? dobra : dobra.map(E)), detalhe);
    });

    var esq = r.contorno.slice().reverse().map(E);
    preencher(F(r.contorno.concat(esq.slice(1, esq.length - 1))), PELE);

    if (r.pomoDeAdao) {
      var cp = T([50, r.alturasDoPescoco[1] - 1.5]);
      p(arco(cp[0], cp[1], 4 * e, 2.5 * e, Math.PI * 1.15, Math.PI * 0.7), detalhe);
    }
    if (r.dobraNoPescoco) {
      var yd = r.submento[1];
      p(A([[41, yd + 1.5], [50, yd + 3.8], [59, yd + 1.5]]), detalhe);
    }
    if (r.cabelo) {
      preencher(F(r.cabelo), COR.cabelo);
      (r.mechas || []).forEach(function (m) { p(A(m), detalhe); });
    }
    if (r.prendedor) {
      [true, false].forEach(function (dir) {
        [[r.prendedor, 2.3], [mais(r.prendedor, -1.2, 1.9), 1.7]].forEach(function (par) {
          var c = dir ? par[0] : E(par[0]);
          circ(c, par[1] * e, { fill: COR.laco });
          circ(c, par[1] * e, detalhe);
        });
      });
    }
    if (r.tiara) p(A([[22.5, 34], [33, 17.5], [50, 11.5], [67, 17.5], [77.5, 34]]), t(COR.forte, 2.4, 0.75));
    if (r.topete) {
      var topo = r.contorno[0][1];
      var a0 = T([48.5, topo + 4]), c1 = T([43, topo - 2.5]), me = T([50.5, topo - 4]), c2 = T([57, topo - 3.5]), fi = T([53, topo + 0.5]);
      p('M' + a0[0] + ' ' + a0[1] + ' Q' + c1[0] + ' ' + c1[1] + ' ' + me[0] + ' ' + me[1] + ' Q' + c2[0] + ' ' + c2[1] + ' ' + fi[0] + ' ' + fi[1], t(CONTORNO, 1.5));
      reta([44, topo + 3.5], [42.5, topo + 0.8], detalhe);
      reta([56.5, topo + 3.5], [58.5, topo + 1], detalhe);
    }
    if (r.laco) {
      var cl = [62, r.contorno[0][1] + 4.5];
      [1, -1].forEach(function (l) {
        var d = F([cl, mais(cl, 4.5 * l, -3), mais(cl, 5.5 * l, 0.8), mais(cl, 4.5 * l, 3.2)]);
        p(d, { fill: COR.laco });
        p(d, t(CONTORNO, 1.1));
      });
      circ(cl, 1.4 * e, { fill: COR.laco });
      circ(cl, 1.4 * e, t(CONTORNO, 1.1));
    }
    if (r.brinco) {
      [true, false].forEach(function (dir) {
        var b = mais(r.baseDaOrelha, 0.6, 1.4), c = dir ? b : E(b);
        circ(c, 1.1 * e, { fill: '#fff' });
        circ(c, 1.1 * e, t(COR.forte, 1));
      });
    }

    // Olhos e sobrancelhas.
    var ext = r.olhoExterno, int_ = r.olhoInterno, h = r.alturaDoOlho, meio = [(int_[0] + ext[0]) / 2, (int_[1] + ext[1]) / 2];
    [true, false].forEach(function (dir, n) {
      function L(q) { return dir ? q : E(q); }
      var dentro = L(int_), fora = L(ext), cima = L(mais(meio, 0.6, -2 * h)), baixo = L(mais(meio, 0, 1.3 * h));
      var a = T(dentro), b = T(fora), c = T(cima), d = T(baixo);
      var olho = 'M' + a[0] + ' ' + a[1] + ' Q' + c[0] + ' ' + c[1] + ' ' + b[0] + ' ' + b[1] + ' Q' + d[0] + ' ' + d[1] + ' ' + a[0] + ' ' + a[1] + ' Z';
      var clip = s('clipPath', { id: id + 'olho' + n });
      clip.appendChild(s('path', { d: olho }));
      g.appendChild(clip);
      var grupo = s('g', { 'clip-path': 'url(#' + id + 'olho' + n + ')' });
      var ci = T(L(mais(meio, 0, 0.1 * h)));
      grupo.appendChild(s('path', { d: olho, fill: '#fff' }));
      grupo.appendChild(s('circle', { cx: ci[0], cy: ci[1], r: h * e, fill: COR.iris }));
      grupo.appendChild(s('circle', { cx: ci[0], cy: ci[1], r: h * 0.45 * e, fill: COR.pupila }));
      grupo.appendChild(s('circle', { cx: ci[0] - 0.3 * h * e, cy: ci[1] - 0.35 * h * e, r: h * 0.22 * e, fill: '#fff' }));
      g.appendChild(grupo);
      p(quad(dentro, cima, fora), t(COR.forte, 1.6));
      p(quad(dentro, baixo, fora), t(CONTORNO, 1, 0.8));
      if (r.dobraDaPalpebra !== false) p(A([L(mais(meio, -1.3 * h, -1.25 * h)), L(mais(meio, 0.4, -2.05 * h)), L(mais(meio, 1.5 * h, -1.35 * h))]), t(CONTORNO, 1, 0.45));
      if (r.cilios) {
        reta(L(mais(ext, -0.5, -0.5)), L(mais(ext, 1.1, -1.7)), t(COR.forte, 1.1));
        reta(L(mais(ext, -1.8, -1.2)), L(mais(ext, -1.1, -2.6)), t(COR.forte, 1.1));
      }
      var ys = int_[1] - r.distanciaDaSobrancelha, gr = r.espessuraDaSobrancelha;
      p(F([[int_[0] - 0.8, ys + 0.2 * gr], [meio[0] + 1.5, ys - 1.3], [ext[0] + 2, ys + 0.8], [meio[0] + 1.5, ys - 1.3 + 0.9 * gr], [int_[0] - 0.6, ys + 1.3 * gr]].map(L)), { fill: COR.forte, 'fill-opacity': r.corDaSobrancelha === undefined ? 0.7 : r.corDaSobrancelha });
    });

    // Nariz e boca.
    var asa = r.asaDoNariz, yo = r.olhoInterno[1], nariz = t(CONTORNO, 1.2);
    p(A([[52.3, yo + 3.5], [53, (yo + asa[1]) / 2 + 1], [asa[0] - 1.2, asa[1] - 4]]), t(CONTORNO, 1, 0.5));
    [true, false].forEach(function (dir) {
      function L(q) { return dir ? q : E(q); }
      p(A([L(mais(asa, -0.9, -3.2)), L(mais(asa, 1, -1)), L(mais(asa, -0.6, 0.3))]), nariz);
    });
    p(A([mais(E(asa), 1.4, 0.3), [50, asa[1] + 1.1], mais(asa, -1.4, 0.3)]), nariz);
    var canto = r.cantoDaBoca, outro = E(canto), lg = canto[0] - 50;
    var labios = F([outro, [50 - lg * 0.45, r.labioDeCima], [50, r.labioDeCima + 0.7], [50 + lg * 0.45, r.labioDeCima], canto, [50 + lg * 0.5, r.labioDeBaixo - 0.4], [50, r.labioDeBaixo], [50 - lg * 0.5, r.labioDeBaixo - 0.4]]);
    p(labios, { fill: COR.labios, 'fill-opacity': r.corDosLabios === undefined ? 1 : r.corDosLabios });
    p(labios, t(CONTORNO, 1, 0.7));
    p(A([outro, [50 - lg * 0.45, canto[1] + 0.3], [50, canto[1] + 0.6], [50 + lg * 0.45, canto[1] + 0.3], canto]), t(COR.forte, 1.3));

    var linhas = linhasDaCabeca(r, T);
    var marcada = pintarLinhas(svg, linhas, estado, { vazio: COR.vazio, cheia: 2.2, fina: 1.3 });
    if (marcada) {
      var c0 = meioDaLinha(marcada.linha);
      etiqueta(svg, c0[0], c0[1], PONTOS[marcada.codigo].rotulo);
    }
    return linhas;
  }

  // ---------- região genital: um esquema técnico, e não uma ilustração

  function pintarGenital(svg, w, H, feminino, estado, id) {
    var SOMBRA = '#DCD3F0', VAZIO = '#C4BBDF';
    var e = Math.min(w / 100, H / 82), ox = (w - 100 * e) / 2, oy = (H - 82 * e) / 2;
    function T(x, y) { return [ox + x * e, oy + y * e]; }
    function pts(l) { return l.map(function (p) { return T(p[0], p[1]); }); }
    var contorno = t(CONTORNO, 1.5), leve = t(CONTORNO, 1.2, 0.45);
    var defs = s('defs', {});
    svg.appendChild(defs);

    var mg = s('linearGradient', { id: id + 'f', gradientUnits: 'userSpaceOnUse', x1: 0, y1: 0, x2: 0, y2: H });
    [[0, '#000'], [0.16, '#fff'], [0.86, '#fff'], [1, '#000']].forEach(function (p) { mg.appendChild(s('stop', { offset: p[0], 'stop-color': p[1] })); });
    defs.appendChild(mg);
    var mask = s('mask', { id: id + 'm', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: w, height: H });
    mask.appendChild(s('rect', { x: 0, y: 0, width: w, height: H, fill: 'url(#' + id + 'f)' }));
    defs.appendChild(mask);
    var gp = s('linearGradient', { id: id + 'p' });
    [[0, SOMBRA], [0.24, PELE], [0.76, PELE], [1, SOMBRA]].forEach(function (p) { gp.appendChild(s('stop', { offset: p[0], 'stop-color': p[1] })); });
    defs.appendChild(gp);

    var pelve = curva(pts([[12, -4], [88, -4], [92, 18], [95, 38], [93, 86], [63, 86], [57, 65], [50, 60], [43, 65], [37, 86], [7, 86], [5, 38], [8, 18]]));
    var camada = s('g', { mask: 'url(#' + id + 'm)' });
    camada.appendChild(s('path', { d: pelve, fill: 'url(#' + id + 'p)' }));
    camada.appendChild(s('path', comAtributos(contorno, { d: pelve })));
    [1, -1].forEach(function (l) {
      camada.appendChild(s('path', comAtributos(leve, { d: curva(pts([[50 - 34 * l, 14], [50 - 20 * l, 30], [50 - 8 * l, 42]]), true) })));
    });
    svg.appendChild(camada);

    function capsula(a, b, raio) {
      var p0 = T(a[0], a[1]), p1 = T(b[0], b[1]);
      var r = { x: p0[0], y: p0[1], width: p1[0] - p0[0], height: p1[1] - p0[1], rx: raio * e };
      svg.appendChild(s('rect', comAtributos(r, { fill: PELE })));
      svg.appendChild(s('rect', comAtributos(contorno, r)));
    }

    if (feminino) {
      capsula([42, 42], [49, 66], 3.5);
      capsula([51, 42], [58, 66], 3.5);
      // Os quadrinhos "de lado": o do lado direito da pessoa fica à esquerda.
      [['direito', true], ['esquerdo', false]].forEach(function (par) {
        function X(x) { return par[1] ? 100 - x : x; }
        var x0 = T(Math.min(X(68), X(95)), 39), x1 = T(Math.max(X(68), X(95)), 73);
        var q = { x: x0[0], y: x0[1], width: x1[0] - x0[0], height: x1[1] - x0[1], rx: 3 * e };
        svg.appendChild(s('rect', comAtributos(q, { fill: '#fff', 'fill-opacity': 0.95 })));
        svg.appendChild(s('rect', comAtributos(leve, q)));
        var lg = T(X(81.5), 40.5);
        svg.appendChild(s('text', { x: lg[0], y: lg[1] + 10, 'text-anchor': 'middle', 'font-size': 10, fill: '#6E7191' }, par[0]));
        var a = T(X(73), 49), c1 = T(X(88), 50), c2 = T(X(88), 66), b = T(X(73), 67);
        var d = 'M' + a[0] + ' ' + a[1] + ' C' + c1[0] + ' ' + c1[1] + ' ' + c2[0] + ' ' + c2[1] + ' ' + b[0] + ' ' + b[1] + ' Z';
        svg.appendChild(s('path', { d: d, fill: PELE }));
        svg.appendChild(s('path', comAtributos(contorno, { d: d })));
        var l0 = T(X(73), 46), l1 = T(X(73), 71);
        svg.appendChild(s('line', comAtributos(contorno, { x1: l0[0], y1: l0[1], x2: l1[0], y2: l1[1] })));
      });
    } else {
      var c = T(50, 61);
      var el = { cx: c[0], cy: c[1], rx: 12 * e, ry: 10 * e };
      svg.appendChild(s('ellipse', comAtributos(el, { fill: PELE })));
      svg.appendChild(s('ellipse', comAtributos(contorno, el)));
      capsula([45.5, 39], [54.5, 60], 4.5);
    }

    var R = function (a, b, c2, d) { return [T(a, b), T(c2, d)]; };
    var linhas = feminino ? {
      labio_espessura_d: R(16, 58, 26.5, 58), labio_espessura_e: R(73.5, 58, 84, 58),
      labio_largura_d: R(42, 53, 49, 53), labio_largura_e: R(51, 53, 58, 53)
    } : {
      penis_base: R(45.5, 43, 54.5, 43), penis_meio: R(45.5, 50, 54.5, 50), penis_ponta: R(46, 56.5, 54, 56.5),
      escroto_comprimento: R(57, 53, 57, 69), escroto_largura: R(38.5, 64, 61.5, 64)
    };
    var marcada = pintarLinhas(svg, linhas, estado, { vazio: VAZIO, cheia: 2.4, fina: 1.5 });
    if (marcada) {
      var m = marcada.linha;
      etiqueta(svg, (m[0][0] + m[1][0]) / 2, (m[0][1] + m[1][1]) / 2 - 14, PONTOS[marcada.codigo].rotulo);
    }
    return linhas;
  }

  // ---------- cabeça e genital: o desenho em cima e a lista de medidas embaixo

  function medidorEmLista(opcoes) {
    var cabeca = opcoes.silhueta.indexOf('cabeca') === 0;
    var feminino = opcoes.silhueta === 'genital_f';
    var H = cabeca ? 300 : 230;
    var id = 'lympha-lista-' + (++contador);
    var medidas = cabeca ? DADOS.cabeca : DADOS.genital.filter(function (m) { return m.fem === feminino; });
    var rosto = cabeca ? DADOS.rostos[formaDe(opcoes.silhueta)] : null;

    var caixa = document.createElement('div');
    caixa.className = 'medidor medidor-lista';
    var fundo = document.createElement('div');
    fundo.className = 'medidor-figura';
    fundo.style.height = H + 'px';
    caixa.appendChild(fundo);

    var nota = document.createElement('p');
    nota.className = 'medidor-nota';
    nota.textContent = cabeca
      ? 'O desenho está de frente para você: o lado direito da pessoa fica à sua esquerda. Clique numa linha para ir à medida.'
      : 'Diagrama esquemático, só para mostrar onde se mede.' + (feminino ? ' O desenho está de frente para você: o lado direito da pessoa fica à sua esquerda.' : '');
    caixa.appendChild(nota);

    var entradas = {}, linhasDasMedidas = {}, atual = null, largura = 0, ultimasLinhas = {};
    var ordem = [];
    medidas.forEach(function (m) {
      if (m.grau) return;
      (m.dois ? [m.c + '_d', m.c + '_e'] : [m.c]).forEach(function (c) { ordem.push(c); });
    });
    atual = ordem[0];

    var temDoisLados = medidas.some(function (m) { return m.dois; });
    if (temDoisLados) {
      var cab = document.createElement('div');
      cab.className = 'linha-medida linha-titulos';
      ['', 'Medida', 'Direito', 'Esquerdo'].forEach(function (x) {
        var c = document.createElement('span');
        c.textContent = x;
        cab.appendChild(c);
      });
      caixa.appendChild(cab);
    }

    function aoFocar(c) { atual = c; desenhar(true); }
    function aoDigitar() { desenhar(true); }
    function aoEnter(c) {
      var prox = ordem[ordem.indexOf(c) + 1];
      if (prox) entradas[prox].focus();
    }

    var grupoAtual = null;
    medidas.forEach(function (m) {
      if (cabeca) {
        var grupo = m.pescoco ? 'Pescoço · a volta inteira' : 'Rosto · de um ponto ao outro';
        if (grupo !== grupoAtual) {
          grupoAtual = grupo;
          var h = document.createElement('p');
          h.className = 'medidor-grupo';
          h.textContent = grupo;
          caixa.appendChild(h);
        }
      }
      var linha = document.createElement('div');
      linha.className = 'linha-medida';
      var num = document.createElement('button');
      num.type = 'button';
      num.className = 'medida-numero';
      num.textContent = m.n;
      num.setAttribute('aria-label', 'Ir para ' + m.longo);
      var nome = document.createElement('span');
      nome.className = 'medida-nome';
      nome.textContent = m.grau ? 'Estadiamento (grau)' : m.curto;
      nome.title = m.longo;
      linha.appendChild(num);
      linha.appendChild(nome);

      if (m.grau) {
        var oculto = document.createElement('input');
        oculto.type = 'hidden';
        oculto.name = m.c;
        var inicial = opcoes.valores && opcoes.valores[m.c];
        if (inicial !== undefined && inicial !== null) oculto.value = String(Math.round(Number(String(inicial).replace(',', '.'))));
        var graus = document.createElement('div');
        graus.className = 'medida-graus';
        graus.setAttribute('role', 'group');
        graus.setAttribute('aria-label', 'Grau do estadiamento');
        [1, 2, 3].forEach(function (g) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'filtro';
          b.textContent = g;
          b.setAttribute('aria-pressed', oculto.value === String(g) ? 'true' : 'false');
          b.addEventListener('click', function () {
            // Clicar de novo no grau escolhido desmarca, como no app.
            oculto.value = oculto.value === String(g) ? '' : String(g);
            Array.prototype.forEach.call(graus.children, function (x) {
              x.setAttribute('aria-pressed', x.textContent === oculto.value ? 'true' : 'false');
            });
          });
          graus.appendChild(b);
        });
        linha.appendChild(graus);
        linha.appendChild(oculto);
      } else {
        var codigos = m.dois ? [m.c + '_d', m.c + '_e'] : [m.c];
        codigos.forEach(function (c) {
          var v = criarVisor(c, opcoes.valores, aoFocar, aoDigitar, aoEnter);
          if (!m.dois) v.visor.classList.add('visor-largo');
          linha.appendChild(v.visor);
          entradas[c] = v.input;
          linhasDasMedidas[c] = linha;
        });
        var escolher = function () {
          // Clicar de novo numa medida já escolhida passa ao outro lado.
          entradas[codigos.length === 2 && atual === codigos[0] ? codigos[1] : codigos[0]].focus();
        };
        num.addEventListener('click', escolher);
        nome.addEventListener('click', escolher);
      }
      caixa.appendChild(linha);
    });

    function estado(c) {
      if (c === atual) return 'selecionado';
      return entradas[c] && entradas[c].value.trim() ? 'preenchido' : 'vazio';
    }

    function desenhar(forcar) {
      var w = fundo.clientWidth;
      if (!w || (!forcar && w === largura)) return;
      largura = w;
      fundo.textContent = '';
      var svg = s('svg', { width: w, height: H, viewBox: '0 0 ' + w + ' ' + H, 'aria-hidden': 'true' });
      ultimasLinhas = cabeca ? pintarCabeca(svg, w, H, rosto, estado, id) : pintarGenital(svg, w, H, feminino, estado, id);
      if (cabeca) {
        [['Direito', 8, 'start'], ['Esquerdo', w - 8, 'end']].forEach(function (x) {
          svg.appendChild(s('text', { x: x[1], y: H - 6, 'text-anchor': x[2], 'font-size': 11.5, 'font-weight': 600, fill: '#6E7191', stroke: '#fff', 'stroke-width': 3, 'paint-order': 'stroke' }, x[0]));
        });
      }
      fundo.appendChild(svg);
      Object.keys(linhasDasMedidas).forEach(function (c) {
        linhasDasMedidas[c].classList.remove('em-destaque');
      });
      if (linhasDasMedidas[atual]) linhasDasMedidas[atual].classList.add('em-destaque');
    }

    fundo.addEventListener('click', function (ev) {
      var r = fundo.getBoundingClientRect();
      var c = maisPerto(ultimasLinhas, ev.clientX - r.left, ev.clientY - r.top);
      if (c && entradas[c]) entradas[c].focus();
    });
    if (window.ResizeObserver) new ResizeObserver(function () { desenhar(false); }).observe(fundo);
    else requestAnimationFrame(function () { desenhar(true); });
    caixa.focar = function () { entradas[atual].focus(); };
    return caixa;
  }

  function tem(silhueta) {
    if (!silhueta) return false;
    if (SILHUETAS[silhueta]) return true;
    if (silhueta === 'genital_f' || silhueta === 'genital_m') return true;
    return /^(cabeca|torax|abdomen)_/.test(silhueta) && !!formaDe(silhueta);
  }

  window.LymphaDesenho = {
    tem: tem,
    medidor: function (opcoes) {
      if (SILHUETAS[opcoes.silhueta]) return medidor(opcoes);
      if (/^(torax|abdomen)_/.test(opcoes.silhueta)) return medidorDoTronco(opcoes);
      return medidorEmLista(opcoes);
    },
    rotulo: function (c) { return PONTOS[c] ? PONTOS[c].rotulo : null; },
    longo: function (c) { return PONTOS[c] ? PONTOS[c].longo : null; },
    ordem: function (c) { return PONTOS[c] ? PONTOS[c].ordem : null; }
  };
})();
