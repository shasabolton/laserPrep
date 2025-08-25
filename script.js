//make svg lines clickable to display thieir size
//0 offset not black if edit offsets input
//etch lines must not be offset
//preserve colors or set outer, inner, border, unclosed and etch colors
//some parts get wrong nestedness value, maybe due to svg being too small

//https://docs.aspose.com/page/net/what-is-ai-file/
//https://help.autodesk.com/view/OARX/2023/ENU/?guid=GUID-FCEF5726-53AE-4C43-B4EA-C84EB8686A66
//https://developer.mozilla.org/en-US/docs/Web/SVG/Attribute/points

//should I let an open line be closed with s for ai file? answer: does not seem to get closed in rdWorks anyway


//get into rdWorks
//offset to make all line paths
//export ai file
//open ai file in my app
//convert to array of {color: cmyk, coords: [[x,y],[x,y]...]}
//reverse offset
//for each scale
  //make scale folder
  //save as dxf, ai and svg
  //offset and save as dxf, ai and svg

var offsetCMYK = "0 1 1 0"; //red;

var input;
var inputThickness = 3.2;
var inputOffset = 0;
var pathsArray = [{ color:"0.7922 0.9961 1.0000 0.0000", coords: [[0,0],[60,0],[60,100],[200,100],[200,0],[283,0],[283,283],[0,283],[0,0]]},
                  { color:"0.7922 0.9961 1.0000 0.0000", coords: [[100,130],[200,130],[200,200],[100,200],[100,130]]}
                 ];
var dxfTxt;
var aiTxt;
var svgTxt;
var thicknesses = [3.2];//, 3.2, 4, 6, 6.4];
var offsets = [0,0.08];
var fileTypes = ["coords", "ai", "dxf", "svg"];
var fileName;
var dpi = 72;

var outputs = {

}

setup();

function setup(){
  var textArea = document.getElementById("textAreaPathsArray");
  textArea.value = JSON.stringify(pathsArray);
  buildOptions();
}

function buildOptions(){
  var options = {thicknesses:thicknesses, offsets:offsets, fileTypes:fileTypes};
  for(var key in options){
    var element = document.getElementById(key+"Input");
    element.value = options[key];
    element.varKey = key
    element.onchange = function(event){
      window[event.target.varKey] = event.target.value.split(",");
      console.log(window[event.target.varKey]);
    }
  }

  
}


//load file
document.getElementById('inputfile')
            .addEventListener('change', function () {
                var inputParams = prompt("what is this files thickness mm and existing offset","3.2,0.08").split(",");
                inputThickness = inputParams[0];
                inputOffset = inputParams[1];
                let fr = new FileReader();
                fr.onload = function () {
                    input = fr.result;
                    document.getElementById('textAreaInput').value = fr.result;
                }
 
                fr.readAsText(this.files[0]);
                fileName = this.files[0].name.split(".")[0];
            })

//convert to parths array eg var paths = [{color:"1 1 0 0",coords: [[0,0],[100,0]]},{ color:"0.7922 0.9961 1.0000 0.0000", coords: [[200,0],[250,0],[250,150],[200,150],[200,0]]}]
function aiToPathsArray(){
  pathsArray = [];
  var path;
  var color;
  var coords;
  //make array split by new lines
  var inputRows = input.split("\r\n"); 
  for(var i = 0; i <inputRows.length; i++){
    //find row with k at the end
    var row = inputRows[i];
    if(row.slice(-1) === "K"){
        //remove the k and set path.color to this value
        color = row.slice(0,-1);
        coords = [];
    }
    else if(row.slice(-1) === "m"|| row.slice(-1) === "L"){
      var coordString = row.slice(0,-2);
      var coordStringArray = coordString.split(" ");
      var coordNumberArray = coordStringArray.map(Number);
      coords.push(coordNumberArray);
    }
    else if(row.slice(-1) === "s" && row.length === 1){
      pathsArray.push({color: color, coords: coords})
    }

  }
  
   var textArea = document.getElementById("textAreaPathsArray");
   textArea.value = JSON.stringify(pathsArray);
  
}




var aiRef = {
  prolog:"%!PS-Adobe-3.0\r\n%%Creator:Adobe Illustrator (TM) 7.000000 Exported from C\r\n%%Title:\r\n%%CreationDate: Thu Nov 11 10:03:59 2010\r\n%%BoundingBox:45 273 480 650\r\n%%DocumentProcessColors: Cyan Magenta Yellow Black\r\n%%DocumentSuppliedResources: procset Adobe_level2_AI5 1.2 0\r\n%%+ procset Adobe_typography_AI5 1.0 1\r\n%%+ procset Adobe_ColorImage_AI6 1.1 0\r\n%%+ procset Adobe_Illustrator_AI5 1.2 0\r\n%%+ procset Adobe_cshow 2.0 8\r\n%0X1.57B447P-1014I3_ColorUsage: Color\r\n%0X1.57B287P-1014I3_TemplateBox:297 421 297 421\r\n%0X1.57B047P-1014I3_DocumentPreview: None\r\n%0X1.57AE47P-1014I5_ArtSize: 595 842 \r\n%0X1.57AC87P-1014I5_NumLayers: 1\r\n%0X0.000000P-1022I5_FileFormat 2.0\r\n%%EndComments\r\n%%BeginProlog\r\n%%EndProlog",
  beginLayer: "\r\n%0X1.57A607P-1014I5_BeginLayer\r\n1 1 1 1 0 0 0 0 0 0 Lb\r\n(Í¼²ã 1) Ln",
  //all values preceed code on same line with space in beween
  setCMYKColorFill: "k", //c m y k
  setCMYKColorStroke: "K",
  setRGBColorFill: "Xa",
  setRGBColorStroke: "XA",
  setLineWidth: "w",
  moveTo: "m",
  lineTo: "L",
  fill: "F",
  stroke:"S",
  fillAndClose: "f",
  strokeAndClose: "s",
  endLayer: "LB\r\n%0X1.57E4C7P-1014I5_EndLayer--",
  pageTrailer:"%%PageTrailer\r\ngsave annotatepage grestore showpage\r\n%%Trailer\r\nAdobe_Illustrator_AI5 /terminate get exec\r\nAdobe_ColorImage_AI6 /terminate get exec\r\nAdobe_typography_AI5 /terminate get exec\r\nAdobe_cshow /terminate get exec\r\nAdobe_level2_AI5 /terminate get exec\r\n%%EOF\r\n"
  
}





function coordsToAi(paths){
  var string = aiRef.prolog + "\r\n";
  string+=aiRef.beginLayer + "\r\n";
  
  for(var pathIndex = 0; pathIndex< paths.length; pathIndex++){
    var coords = paths[pathIndex].coords;
    string+= paths[pathIndex].color + " " + aiRef.setCMYKColorStroke + "\r\n";
    string+= "0.5 " + aiRef.setLineWidth + "\r\n";
  
    string += coords[0][0] + " " + coords[0][1] + " " + aiRef.moveTo + "\r\n";
    
    for(var i = 1; i< coords.length; i++){
      string += coords[i][0] + " " + coords[i][1] + " " + aiRef.lineTo + "\r\n";
    }
    string+=aiRef.strokeAndClose + "\r\n";
  }
  
  string+=aiRef.endLayer + "\r\n";
  string+=aiRef.pageTrailer + "\r\n";
    
  aiTxt = string;
  var textArea = document.getElementById("textAreaAi");
  textArea.value = string;
  return string;
}




var dxfRef = {
  colorCode: "62", // then 0 - 256 on new line
  start:"0\r\nSECTION\n2\r\nHEADER\r\n9\r\n$ACADVER\r\n1\r\nAC1009\r\n0\r\nENDSEC\r\n0\r\nSECTION\r\n2\r\nTABLES\r\n0\r\nENDSEC\r\n0\r\nSECTION\r\n2\r\nBLOCKS\r\n0\r\nENDSEC",
  endSection: "0\r\nENDSEC\r\n  0",
  entities:"0\r\nSECTION\r\n2\r\nENTITIES",
  line:"0\r\nLINE\r\n8\r\n0\r\n62\r\n250",
  lineStartX:"10",
  lineStartY:"20",
  lineStartZ:"30",
  lineEndX:"11",
  lineEndY:"21",
  lineEndZ:"31",
  polyline:"0\r\nPOLYLINE\r\n  5\r\n3C\r\n330\r\n1F\r\n100\r\nAcDbEntity\r\n  8\r\n\U+00CD\U+00BC\U+00B2\U+00E3 1\r\n 62\r\n   250\r\n420\r\n  3552825\r\n370\r\n    18\r\n100\r\nAcDb2dPolyline\r\n 66\r\n     1\r\n 10\r\n0.0\r\n 20\r\n0.0\r\n 30\r\n0.0",
  vertex:"0\r\nVERTEX\r\n  5\r\n3D\r\n330\r\n3C\r\n100\r\nAcDbEntity\r\n  8\r\n\U+00CD\U+00BC\U+00B2\U+00E3 1\r\n 62\r\n   250\r\n420\r\n  3552825\r\n370\r\n    18\r\n100\r\nAcDbVertex\r\n100\r\nAcDb2dVertex",
  polylineEnd:"0\r\nSEQEND\r\n  5\r\n42\r\n330\r\n3C\r\n100\r\nAcDbEntity\r\n  8\r\n\U+00CD\U+00BC\U+00B2\U+00E3 1\r\n370\r\n    18",
  spline:"",//not done yet
  colorNumbers: ["Red", "Yellow", "Green", "Cyan", "Blue", "Magenta", "Black"]
  //start
  //entities
  //polyline
  //for each vertex: vertex, lineStartX, lineStartY, lineStartZ
  //repeat first vertex if closed
  //polylineEnd
  //endSection
}


function coordsToDxf(paths){
  var colorsUsed = [];
  var colorNumber = 1;
  var string = dxfRef.start + "\r\n";
  string+=dxfRef.entities + "\r\n";
  
   for(var pathIndex = 0; pathIndex< paths.length; pathIndex++){
     var cmyk = paths[pathIndex].color;
     var colorNumber = colorsUsed.indexOf(cmyk)+1;
     if( colorNumber=== 0){
        colorsUsed.push(cmyk);
        colorNumber = colorsUsed.length;
     }
       
     var coords = paths[pathIndex].coords;
     
     string+=dxfRef.polyline + "\r\n";
     string+=dxfRef.colorCode + "\r\n";
     string+=colorNumber + "\r\n";
     
     
     for(var i = 0; i< coords.length; i++){
        string+=dxfRef.vertex + "\r\n";
        string+=dxfRef.lineStartX + "\r\n";
        string+= coords[i][0]*25.4/dpi +"\r\n";
        string+=dxfRef.lineStartY + "\r\n";
        string+= coords[i][1]*25.4/dpi +"\r\n";  
        string+=dxfRef.lineStartZ + "\r\n";
        string+= 0 +"\r\n";  
     }
     string+=dxfRef.polylineEnd + "\r\n";
   }
  
  
  string+=dxfRef.endSection + "\r\n";
  
  dxfTxt = string;
  var textArea = document.getElementById("textAreaDxf");
  textArea.value = string;
  return string;
}




var svgRef = {
  start: '<?xml version="1.0" encoding="utf-8"?>\r\n<!-- Generator: Adobe Illustrator 16.0.0, SVG Export Plug-In . SVG Version: 6.00 Build 0)  -->\r\n<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">\r\n<svg version="1.1" id="Í_xBC__xB2_ã_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" x="0px" y="0px" width="1000px" height="1000px" viewBox="0 0 1000 1000" enable-background="new 0 0 1000 1000" xml:space="preserve">\r\n',
  polygon: '<polygon fill-rule="evenodd" clip-rule="evenodd" fill="none" stroke="#" stroke-width="0.1" stroke-miterlimit="10" points="POINTS"/>\r\n\r\n',
  end: "</svg>",
  ruler100mm: '<polygon fill-rule="evenodd" clip-rule="evenodd" fill="none" stroke="#000000" stroke-width="2" stroke-miterlimit="10" points="0 0, 283 0"/>\r\n\r\n',
}




function coordsToSvg(paths){
  var string = svgRef.start + '\r\n' +svgRef.ruler100mm;
  
  for(var pathIndex = 0; pathIndex< paths.length; pathIndex++){
    var polygonString = ''+ svgRef.polygon;
    var pointsString = '';
    var coords = paths[pathIndex].coords;
    var cmykArray = paths[pathIndex].color.split(" ");
    var hexColor = cmykToHex(cmykArray[0],cmykArray[1],cmykArray[2],cmykArray[3]);
    polygonString = polygonString.replace("#",hexColor);
    
    for(var i = 0; i< coords.length; i++){
      pointsString += coords[i][0] + "," + coords[i][1] + " ";
    }
    polygonString = polygonString.replace("POINTS", pointsString);
    string += polygonString;
  }
  
  string += svgRef.end;   
  svgTxt = string;
  var textArea = document.getElementById("textAreaSvg");
  textArea.value = string;
  drawSvg(string);
  return string;
}


function drawSvg(svgString){
  var svgViewerDiv = document.getElementById("svgViewerDiv");
  //svgViewerDiv.innerHTML += svgString;
  var div = document.createElement("div");
  svgViewerDiv.append(div);
  div.style.height ="50px";
  div.style.width ="50px";
  div.style.position ="absolute";
  div.innerHTML = svgString;
  
  var svgFilesDiv = document.getElementById("svgFilesDiv");
  var showCheck = document.createElement("INPUT");
  showCheck.setAttribute("type", "checkbox");
  showCheck.checked = true;
  svgFilesDiv.append(showCheck);
  showCheck.div = div;
  showCheck.onchange = function(event){
    if(event.target.checked === true){
      event.target.div.style.display = "block";
    }
    
    else{
      event.target.div.style.display = "none";
    }
    
  }
}


var svgZoomSlider = document.getElementById("zoomSlider");
svgZoomSlider.onchange = function(event){
  var svgViewerDiv = document.getElementById("svgViewerDiv");
  for(var i = 0; i< svgViewerDiv.children.length; i++){
    var width = 1000*event.target.value+"px";
    console.log(width);
    svgViewerDiv.children[i].style.height = width;
    svgViewerDiv.children[i].style.width = width;
  }
}












function scaleOffsetConvertClicked(){
  setCrossCount(pathsArray);
  for(var i = 0; i< pathsArray.length; i++){
      setHandedness(pathsArray[i]);
  }

  for(var thickness of thicknesses){
    outputs[thickness + "mm wood"] = {};
    var scaleFactor = thickness/inputThickness;
    var pathsArrayScaled = scale(pathsArray, scaleFactor); 
    for(var offset of offsets){
      outputs[thickness + "mm wood"][offset + "mm offset"] = {};
      var  pathsArrayScaledAndOffset = offsetPaths(pathsArrayScaled, mmToPoints(offset - inputOffset,dpi));
      for(var fileType of fileTypes){
         outputs[thickness + "mm wood"][offset + "mm offset"][fileType] = convert(pathsArrayScaledAndOffset, fileType);
      }
    }    
  }
}


function mmToPoints(mm,dotsPerInch){
  return mm/25.4*dotsPerInch;
}


function scale(inputUnscaled, scaleFactor){  //input is a pathArray
  var output = JSON.parse(JSON.stringify(inputUnscaled));
  if(scaleFactor!= 1){
    for(var i = 0; i<output.length; i++){
      var path = output[i];
      for(var j = 0; j<path.coords.length; j++){
        var coord = path.coords[j];
        for(var k = 0; k< coord.length; k++){
          coord[k] *= scaleFactor;
        }
      }
    }
  }
  
  return output;
}


















function setHandedness(path){
  //(x2 − x1)(y2 + y1).
  //+ve = clockwise
  var sum = 0;
  for(var i = 0; i<path.coords.length-1; i++){
    sum += ((path.coords[i][0] - path.coords[i+1][0])*(path.coords[i][1] + path.coords[i+1][1]));    
  }
  if(sum>0){
    path.handedness = "clockwise";
  }
  else{path.handedness = "anticlockwise"}
}






















function setCrossCount(paths){
  
  //an inside path will cross an odd number not including itself
  //an outside path will cross and even number not including itself
  //loop through all paths as a starting path
  for(var i = 0; i<paths.length; i++){
    var startPath = paths[i];
    var startCoord = startPath.coords[0];
    startPath.crossCount = 0;
    //loop throuh all others as a pathCrossed
    for(var j = 0; j<paths.length; j++){   
      
      //dont look at yourself
      if(startPath != pathCrossed){
        var pathCrossed = paths[j];
        
        //assign closed value if not yet ssigned
        if(pathCrossed.hasOwnProperty("closed") === false){
          var startCoord = pathCrossed.coords[0];
          var endCoord = pathCrossed.coords[pathCrossed.coords.length-1];
          if(startCoord[0] === endCoord[0] && startCoord[1] === endCoord[1]){
            pathCrossed.closed = true;
          }
          else{pathCrossed.closed = false;}
        }
        
        
        if(pathCrossed.closed === true){
          //check if any coordinates cross
          for(var k = 0; k<pathCrossed.coords.length-1; k++){
            //if at leat one point is to the right
            if(pathCrossed.coords[k][0]>startCoord[0] || pathCrossed.coords[k+1][0]>startCoord[0]){
              //see if crossed
              if(pathCrossed.coords[k][1]<startCoord[1] && pathCrossed.coords[k+1][1]>startCoord[1] || pathCrossed.coords[k][1]>startCoord[1] && pathCrossed.coords[k+1][1]<startCoord[1]){
                startPath.crossCount++;
              }
            }
          }
        }
        
        
      }

    }
  }
  
}





function countCrossings(startCoord, pathCrossed){
  var crossCount = 0;
  for(var k = 0; k<pathCrossed.coords.length-1; k++){
            //if at least one point is to the right
            if(pathCrossed.coords[k][0]>startCoord[0] || pathCrossed.coords[k+1][0]>startCoord[0]){
              //see if crossed
              if(pathCrossed.coords[k][1]<startCoord[1] && pathCrossed.coords[k+1][1]>startCoord[1] || pathCrossed.coords[k][1]>startCoord[1] && pathCrossed.coords[k+1][1]<startCoord[1]){
                crossCount++;
              }
            }
          }
  return crossCount;
}








function offsetPaths(input, offset){
  //if clocwise, right turn = left offset, left turn = left offset
  //if anticlockwise. right turn = right offset
  if(offset === 0){
    return input;
  }
  else{
    var output = JSON.parse(JSON.stringify(input));
    
    for(var i = 0; i< output.length; i++){
      output[i]["color"] = offsetCMYK;
      var path = input[i];
      if(path.closed = true){
        for(var j = 0; j<path.coords.length; j++){
          var coord = path.coords[j];
          if(j === 0){
            var prevCoord = path.coords[path.coords.length-2]
          }
          else{
            var prevCoord = path.coords[j-1];
          }
          if(j === path.coords.length-1){
            var nextCoord = path.coords[1];
          }
          else{
            var nextCoord = path.coords[j+1];
          }
          //get average x,y of the poits either side
          var neighbourAvg = [(prevCoord[0]+nextCoord[0])/2 , (prevCoord[1]+nextCoord[1])/2];
          var difCoord = [coord[0]-neighbourAvg[0] , coord[1]-neighbourAvg[1]];
          //get perpTangent
          var behindSlope = normalize([coord[0]- prevCoord[0],coord[1]- prevCoord[1]]);
          var infrontSlope = normalize([nextCoord[0] -coord[0],nextCoord[1] - coord[1]]);
          var tangent= normalize([(behindSlope[0] + infrontSlope[0]),(behindSlope[1] + infrontSlope[1])]);
          var perpTangent = [tangent[1],-tangent[0]];
          //var convexitySign = Math.pow(-1,countCrossings(neighbourAvg,path)+1);
          //var difLength = Math.sqrt(Math.pow(difCoord[0],2)+Math.pow(difCoord[1],2));
          //var normGrad = [difCoord[0]/difLength, difCoord[1]/difLength];
          var nestedSign = Math.pow(-1,path.crossCount%2);
          //if internal corner, clockwise = left turn, anticlockwise = right turn
          //then internal sign flip = -1;
          output[i].coords[j][0] += offset*perpTangent[0]*nestedSign;//*convexitySign;
          output[i].coords[j][1] += offset*perpTangent[1]*nestedSign;//*convexitySign;
          
        }
        
      }
    }
    
    return output;
  }
}














function convert(input, fileType){
  if(fileType === "coords"){
    return input;
  }
  else if(fileType === "ai"){
    return coordsToAi(input);
  }
  else if(fileType === "dxf"){
    return coordsToDxf(input);
  }
  else if(fileType === "svg"){
    return coordsToSvg(input);
  }
}




function download(){
  var name = fileName;
  for(var thickness in outputs){
    for(var offset in outputs[thickness]){
      for(var fileType in outputs[thickness][offset]){
        if(fileType != "coords"){
          var text = outputs[thickness][offset][fileType];
          var blob = new Blob([text], { type: "text/plain"});
          var anchor = document.createElement("a");
          anchor.download = name+ " " + thickness + " " + offset +  "." + fileType;
          anchor.href = window.URL.createObjectURL(blob);
          anchor.target ="_blank";
          anchor.style.display = "none"; // just to be safe!
          document.body.appendChild(anchor);
          anchor.click();
          document.body.removeChild(anchor);
        }
        
      }
    }
  }
    
 }



function generalDownload(content){
  var name = fileName; 
  var text = content;
  var blob = new Blob([text], { type: "text/plain"});
  var anchor = document.createElement("a");
  anchor.download = name+".zip";
  anchor.href = window.URL.createObjectURL(blob);
  anchor.target ="_blank";
  anchor.style.display = "none"; // just to be safe!
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
   
 }


function downloadZipped(){
  var zip = new JSZip();

// Add an top-level, arbitrary text file with contents
zip.file("Hello.txt", "Hello World\n");

// Generate a directory within the Zip file structure
var img = zip.folder("images");

// Add a file to the directory, in this case an image with data URI as contents
img.file("image.txt", "not an image\n");

// Generate the zip file asynchronously
zip.generateAsync({type:"blob"})
.then(function(content) {
    // Force down of the Zip file
    //saveAs(content, "archive.zip");
    generalDownload(content);
});
}


function downloadZippedOutputs(){
  var zip = new JSZip();
  var name = fileName;
  var mainFolder = zip.folder(name);
  for(var thickness in outputs){
    var thicknessFolder = mainFolder.folder(thickness);
    for(var offset in outputs[thickness]){
      var offsetFolder = thicknessFolder.folder(offset);
      for(var fileType in outputs[thickness][offset]){
        if(fileType != "coords"){
          offsetFolder.file(name+ " " + thickness + " " + offset +  "." + fileType, outputs[thickness][offset][fileType]);          
        }        
      }
    }
  }
  // Generate the zip file asynchronously
  zip.generateAsync({type:"blob"})
  .then(function(content) {
      // Force down of the Zip file
      //saveAs(content, "archive.zip");
      generalDownload(content);
  });
}


