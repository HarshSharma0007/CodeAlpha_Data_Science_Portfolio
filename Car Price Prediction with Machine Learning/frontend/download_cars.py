import urllib.request
import os

os.makedirs("public/cars", exist_ok=True)
cars = {
    "Toyota": "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e4/2014_Toyota_Camry_%28ASV50R%29_Altise_sedan_%282016-01-04%29_01.jpg/640px-2014_Toyota_Camry_%28ASV50R%29_Altise_sedan_%282016-01-04%29_01.jpg",
    "Honda": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/2018_Honda_Civic_SR_VTEC_1.0_Front.jpg/640px-2018_Honda_Civic_SR_VTEC_1.0_Front.jpg",
    "BMW": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f0/BMW_G11_IMG_2002.jpg/640px-BMW_G11_IMG_2002.jpg",
    "Mercedes": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9b/2019_Mercedes-Benz_A200_AMG_Line_Premium_1.3_Front.jpg/640px-2019_Mercedes-Benz_A200_AMG_Line_Premium_1.3_Front.jpg",
    "Ford": "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/2017_Ford_Mustang_GT_5.0_Front.jpg/640px-2017_Ford_Mustang_GT_5.0_Front.jpg",
    "Audi": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/2018_Audi_A8_50_TDI_Quattro_Automatic_3.0_Front.jpg/640px-2018_Audi_A8_50_TDI_Quattro_Automatic_3.0_Front.jpg"
}

for name, url in cars.items():
    print(f"Downloading {name}...")
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    with urllib.request.urlopen(req) as response, open(f"public/cars/{name.lower()}.jpg", 'wb') as out_file:
        out_file.write(response.read())

print("Done downloading car images!")
