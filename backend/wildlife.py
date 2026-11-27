"""Open-vocabulary wildlife detector. Labels are candidate predictions, not verified taxonomy."""
import os
from pathlib import Path
from ultralytics import YOLO, YOLOWorld

ANIMALS = tuple(dict.fromkeys('''tiger|lion|leopard|cheetah|jaguar|snow leopard|clouded leopard|lynx|bobcat|cougar|wildcat|hyena|wolf|fox|jackal|dhole|coyote|wild dog|elephant|rhinoceros|hippopotamus|giraffe|zebra|wild buffalo|bison|gaur|yak|wildebeest|antelope|gazelle|impala|oryx|kudu|deer|elk|moose|reindeer|wild boar|warthog|camel|llama|alpaca|tapir|okapi|bear|polar bear|giant panda|red panda|sloth bear|raccoon|badger|otter|mongoose|meerkat|wolverine|skunk|squirrel|rabbit|hare|porcupine|beaver|capybara|hedgehog|pangolin|armadillo|anteater|sloth|kangaroo|wallaby|koala|wombat|platypus|echidna|monkey|gorilla|chimpanzee|orangutan|baboon|macaque|langur|gibbon|lemur|bat|crocodile|alligator|gharial|monitor lizard|iguana|chameleon|gecko|komodo dragon|snake|cobra|python snake|viper|turtle|tortoise|frog|toad|salamander|eagle|hawk|falcon|owl|vulture|peacock|parrot|hornbill|kingfisher|woodpecker|flamingo|pelican|stork|crane bird|heron|ostrich|emu|cassowary|penguin|swan|duck|goose|pigeon|crow|sparrow|toucan|macaw|bird|seal|sea lion|walrus|dolphin|whale|shark|stingray|octopus|fish|dog|cat|horse|cow|sheep|goat'''.split('|')))
# Competing background classes help avoid forcing a wildlife label onto people or objects.
BACKGROUND = ('person','car','truck','chair','table','tree','rock','building','backpack','cell phone','bicycle')
COCO_ANIMALS = {'bird','cat','dog','horse','sheep','cow','elephant','bear','zebra','giraffe'}
WEIGHTS = os.getenv('WILDTRACE_MODEL','yolov8s-worldv2.pt')
CONF = float(os.getenv('WILDTRACE_CONF','0.25'))
DEVICE = os.getenv('WILDTRACE_DEVICE','cpu')
SIZE = int(os.getenv('WILDTRACE_IMGSZ','640'))

def load_model():
    if 'world' in Path(WEIGHTS).name.lower():
        detector = YOLOWorld(WEIGHTS)
        detector.set_classes(list(ANIMALS + BACKGROUND))
    else:
        detector = YOLO(WEIGHTS)
    return detector

def predict(detector, image):
    result = detector.predict(image, conf=CONF, imgsz=SIZE, device=DEVICE, iou=.5, agnostic_nms=True, max_det=100, verbose=False)[0]
    boxes = []
    for b in result.boxes:
        name = result.names[int(b.cls.item())]
        if name in BACKGROUND: continue
        if 'world' in Path(WEIGHTS).name.lower() and name not in ANIMALS: continue
        if Path(WEIGHTS).name == 'yolov8n.pt' and name not in COCO_ANIMALS: continue
        boxes.append({'species':name,'confidence':round(float(b.conf.item())*100,2),'box':[min(1.,max(0.,float(x))) for x in b.xyxyn[0].tolist()]})
    return boxes

if __name__ == '__main__':
    from PIL import Image
    print(f'Preparing {WEIGHTS}; first run downloads model and text encoder.', flush=True)
    detector = load_model()
    predict(detector, Image.new('RGB',(640,640)))
    print(f'Model ready. Default wildlife vocabulary: {len(ANIMALS)} candidate labels.')
