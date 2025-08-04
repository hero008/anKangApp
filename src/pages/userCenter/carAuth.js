import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView,
    TextInput,
    FlatList,
    ImageBackground
} from 'react-native'
import Header from '../../component/header'
import Api from '../../api/api'
import Loading from '../../component/loading'
import util from '../../common/utils'
import Icon from 'react-native-vector-icons/Ionicons'
import ImagePicker from '../../component/imagePicker'

// 认证车辆界面
export default class carAuth extends Component {
    constructor(props) {
        super(props)
        this.state = {
            isLoading: false,
            isOpen: false,
            verifi_no:'',//监督卡
            car_call_phone:'',//电召号
            driving_card_front: '',//行驶证正面
            driving_card_back: '',///行驶证背面
            car_people: '',//人车合影
            certificate_2: '',//服务监督卡照片
            pickerType: '',//图片选择器类型
            carInfo: {}
        }
    }

    componentDidMount(){
        let params = this.props.route.params
        if(params.car){
            let car = params.car
            let carInfo={
                PlateNumber:car.car_number,
                Owner:car.owner,
                UseCharacter:car.useCharacter,
                Vin:car.vin,
                EngineNumber:car.engineNumber,
                RegisterDate:car.registerDate,
                FileNumber:car.fileNumber,
                ApprovedPassengerCapacity:car.approvedPassengerCapacity
            }
            this.setState({
                verifi_no:car.verifi_no,
                car_call_phone:car.car_call_phone,
                driving_card_front:car.driving_license_image,
                driving_card_back:car.driving_license_back_image,
                car_people:car.car_human_image,
                certificate_2:car.fuwu_image,
                carInfo
            })
        }
    }

    setLoading(val) {
        this.setState({ isLoading: val })
    }

    setText(txt,type){
        let carInfo = this.state.carInfo
        if(type==1){
            carInfo.PlateNumber = txt
        }else if(type==2){
            carInfo.Owner = txt
        }else if(type==3){
            carInfo.UseCharacter = txt
        }else if(type==4){
            carInfo.Vin = txt
        }else if(type==5){
            carInfo.EngineNumber = txt
        }else if(type==6){
            carInfo.RegisterDate = txt
        }else if(type==7){
            carInfo.FileNumber = txt
        }else if(type==8){
            carInfo.ApprovedPassengerCapacity = txt
        }
    }

    uploadView() {
        let { driving_card_front, driving_card_back, car_people, certificate_2, carInfo } = this.state
        return (
            <View>
                <View style={{ paddingHorizontal: 15, backgroundColor: "#fff" }}>
                    <View style={{ paddingVertical: 15 }}>
                        <Text style={{ fontSize: 14, color: '#333333', fontWeight: 'bold' }}>行驶证</Text>
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingBottom: 10 }}>
                        <TouchableOpacity onPress={() => this.setState({ isOpen: true, pickerType: 'driving_card_front' })}>
                            <ImageBackground
                                source={driving_card_front ? { uri: driving_card_front } : require('../../static/d_f.png')}
                                style={styles.upload_bg}
                            >
                                {
                                    driving_card_front ? null :
                                        <View style={styles.upload_txt}>
                                            <Text style={{ fontSize: 13, color: '#697488' }}>上传行驶证正面<Text style={{ color: '#FF3636' }}>*</Text></Text>
                                        </View>
                                }
                            </ImageBackground>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => this.setState({ isOpen: true, pickerType: 'driving_card_back' })}>
                            <ImageBackground
                                source={driving_card_back ? { uri: driving_card_back } : require('../../static/d_b.png')}
                                style={styles.upload_bg}
                            >
                                {
                                    driving_card_back ? null :
                                        <View style={styles.upload_txt}>
                                            <Text style={{ fontSize: 13, color: '#697488' }}>上传行驶证反面<Text style={{ color: '#FF3636' }}>*</Text></Text>
                                        </View>
                                }
                            </ImageBackground>
                        </TouchableOpacity>
                    </View>
                </View>
                <View style={{ paddingHorizontal: 15 }}>
                    {
                        carInfo.PlateNumber ?
                            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 40 }}>
                                <Text style={{ fontSize: 14, color: "#333" }}>车牌</Text>
                                <TextInput
                                    placeholder='请输入车牌号'
                                    defaultValue={carInfo.PlateNumber}
                                    underlineColorAndroid={'transparent'}
                                    style={{ fontSize: 14, color: "#333", textAlign: 'right' }}
                                    onChangeText={(txt)=>this.setText(txt,1)}
                                />
                            </View> : null
                    }
                    {
                        carInfo.Owner ?
                            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 40 }}>
                                <Text style={{ fontSize: 14, color: "#333" }}>所有人</Text>
                                <TextInput
                                    placeholder='请输入车辆所有人'
                                    defaultValue={carInfo.Owner}
                                    underlineColorAndroid={'transparent'}
                                    style={{ fontSize: 14, color: "#333", textAlign: 'right' }}
                                    onChangeText={(txt)=>this.setText(txt,2)}
                                />
                            </View> : null
                    }
                    {
                        carInfo.UseCharacter ?
                            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 40 }}>
                                <Text style={{ fontSize: 14, color: "#333" }}>使用性质</Text>
                                <TextInput
                                    placeholder='请输入车辆使用性质'
                                    defaultValue={carInfo.UseCharacter}
                                    underlineColorAndroid={'transparent'}
                                    style={{ fontSize: 14, color: "#333", textAlign: 'right' }}
                                    onChangeText={(txt)=>this.setText(txt,3)}
                                />
                            </View> : null
                    }
                    {
                        carInfo.Vin ?
                            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 40 }}>
                                <Text style={{ fontSize: 14, color: "#333" }}>车架号</Text>
                                <TextInput
                                    placeholder='请输入车架号'
                                    defaultValue={carInfo.Vin}
                                    underlineColorAndroid={'transparent'}
                                    style={{ fontSize: 14, color: "#333", textAlign: 'right' }}
                                    onChangeText={(txt)=>this.setText(txt,4)}
                                />
                            </View> : null
                    }
                    {
                        carInfo.EngineNumber ?
                            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 40 }}>
                                <Text style={{ fontSize: 14, color: "#333" }}>发动机号</Text>
                                <TextInput
                                    placeholder='请输入发动机号'
                                    defaultValue={carInfo.EngineNumber}
                                    underlineColorAndroid={'transparent'}
                                    style={{ fontSize: 14, color: "#333", textAlign: 'right' }}
                                    onChangeText={(txt)=>this.setText(txt,5)}
                                />
                            </View> : null
                    }
                    {
                        carInfo.RegisterDate ?
                            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 40 }}>
                                <Text style={{ fontSize: 14, color: "#333" }}>注册日期</Text>
                                <TextInput
                                    placeholder='请输入注册日期'
                                    defaultValue={carInfo.RegisterDate}
                                    underlineColorAndroid={'transparent'}
                                    style={{ fontSize: 14, color: "#333", textAlign: 'right' }}
                                    onChangeText={(txt)=>this.setText(txt,6)}
                                />
                            </View> : null
                    }
                    {
                        carInfo.FileNumber ?
                            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 40 }}>
                                <Text style={{ fontSize: 14, color: "#333" }}>档案编号</Text>
                                <TextInput
                                    placeholder='请输入档案编号'
                                    defaultValue={carInfo.FileNumber}
                                    underlineColorAndroid={'transparent'}
                                    style={{ fontSize: 14, color: "#333", textAlign: 'right' }}
                                    onChangeText={(txt)=>this.setText(txt,7)}
                                />
                            </View> : null
                    }
                    {
                        carInfo.ApprovedPassengerCapacity ?
                            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 40 }}>
                                <Text style={{ fontSize: 14, color: "#333" }}>核定人数</Text>
                                <TextInput
                                    placeholder='请输入车辆核定人数'
                                    defaultValue={carInfo.ApprovedPassengerCapacity}
                                    underlineColorAndroid={'transparent'}
                                    style={{ fontSize: 14, color: "#333", textAlign: 'right' }}
                                    onChangeText={(txt)=>this.setText(txt,8)}
                                />
                            </View> : null
                    }
                </View>
                <View style={{ paddingHorizontal: 15, backgroundColor: "#fff", marginBottom: 10 }}>
                    <View style={{ paddingVertical: 15 }}>
                        <Text style={{ fontSize: 14, color: '#333333', fontWeight: 'bold' }}>人车合影</Text>
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingBottom: 10 }}>
                        <TouchableOpacity onPress={() => this.setState({ isOpen: true, pickerType: 'car_people' })}>
                            <ImageBackground
                                source={car_people ? { uri: car_people } : require('../../static/upload.png')}
                                style={styles.upload_bg}
                            >
                                {
                                    car_people ? null :
                                        <View style={styles.upload_txt}>
                                            <Text style={{ fontSize: 13, color: '#697488' }}>上传人车合影<Text style={{ color: '#FF3636' }}>*</Text></Text>
                                        </View>
                                }
                            </ImageBackground>
                        </TouchableOpacity>
                    </View>
                </View>
                <View style={{ paddingHorizontal: 15, backgroundColor: "#fff", marginBottom: 20 }}>
                    <View style={{ paddingVertical: 15 }}>
                        <Text style={{ fontSize: 14, color: '#333333', fontWeight: 'bold' }}>相关资格证</Text>
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingBottom: 10 }}>
                        <TouchableOpacity onPress={() => this.setState({ isOpen: true, pickerType: 'certificate_2' })}>
                            <ImageBackground
                                source={certificate_2 ? { uri: certificate_2 } : require('../../static/upload.png')}
                                style={styles.upload_bg}
                            >
                                {
                                    certificate_2 ? null :
                                        <View style={styles.upload_txt}>
                                            <Text style={{ fontSize: 13, color: '#697488' }}>服务监督卡照片<Text style={{ color: '#FF3636' }}>*</Text></Text>
                                        </View>
                                }
                            </ImageBackground>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        )
    }

    onPickImage(e) {
        this.setLoading(true)
        let { uri, fileName } = e
        let default_image = {
            uri: uri,
            type: "multipart/form-data",
            name: fileName
        }
        let datakey = []
        datakey['image_file_storageImage'] = default_image
        Api.uploadImage(datakey).then(res => {
            if (res.status == 0) {
                let { pickerType } = this.state
                let url = res.data.imageUrl
                this.checkImage(url, pickerType)
            }else{
                this.setLoading(false)
            }
        })
    }


    checkImage(url, type) {
        let func
        let obj = {}
        if (type == 'driving_card_front') {
            obj.driving_license_image = url
            func = Api.getDrivingInfo(obj, 'front')
        }
        if (type == 'driving_card_back') {
            obj.driving_license_back_image = url
            func = Api.getDrivingInfo(obj, 'back')
        }
        if (func) {
            func.then(res => {
                this.setLoading(false)
                if (res.status == 0) {
                    let FaceResult = res.data.FaceResult || {}
                    let BackResult = res.data.BackResult || {}
                    let carInfo = this.state.carInfo
                    let info = Object.assign(carInfo, FaceResult, BackResult)
                    LOG('====>>>>>>', JSON.stringify(info))
                    this.setState({ carInfo: info, [type]: url })
                } else {
                    util.onToast(res.msg)
                }
            })
        } else {
            this.setState({
                [type]: url
            })
            this.setLoading(false)
        }

    }

    async onSubmit(){
        let {verifi_no,car_call_phone,driving_card_front,driving_card_back,carInfo,car_people,certificate_2} = this.state
        if(!verifi_no){
            util.onToast('请输入监督卡号码')
            return false
        }
        if(!car_call_phone){
            util.onToast('请输入车辆电召号')
            return false
        }
        if(!driving_card_front){
            util.onToast('请上传行驶证正面图片')
            return false
        }
        if(!driving_card_front){
            util.onToast('请上传行驶证首页图片')
            return false
        }
        if(!driving_card_back){
            util.onToast('请上传行驶证副页图片')
            return false
        }
        if(!car_people){
            util.onToast('请上传人车合影')
            return false
        }
        if(!certificate_2){
            util.onToast('请上传服务监督卡照片')
            return false
        }
        let obj={
            verifi_no,
            car_call_phone,
            fuwu_image:certificate_2,
            driving_license_image:driving_card_front,
            driving_license_back_image:driving_card_back,
            car_human_image:car_people,
            plateNumber:carInfo.PlateNumber,
            owner:carInfo.Owner,
            useCharacter:carInfo.UseCharacter,
            vin:carInfo.Vin,
            engineNumber:carInfo.EngineNumber,
            registerDate:carInfo.RegisterDate,
            fileNumber:carInfo.FileNumber,
            approvedPassengerCapacity:carInfo.ApprovedPassengerCapacity
        }
        let params = this.props.route.params
        if(params.car){
            obj.id = params.car.id
        }
        await this.setLoading(true)
        Api.addCar(obj).then(res=>{
            this.setLoading(false)
            util.onToast(res.msg)
            if(res.status==0){

                params.callback&&params.callback()
                this.props.navigation.pop()
            }
        })
    }

    render() {
        return (
            <View style={{ flex: 1, backgroundColor: "#F7F7F7" }}>
                <Header navigation={this.props.navigation} initObj={{ title: '认证车辆' }} />
                <ScrollView style={{ flex: 1 }}>
                    <View style={{ marginBottom: 10 }}>
                        <View style={styles.input_rows}>
                            <View style={{ width: 100 }}>
                                <Text style={{ fontSize: 14, color: "#333" }}><Text style={{ color: "#f00" }}>*</Text>监督卡</Text>
                            </View>
                            <View style={{ flex: 1 }}>
                                <TextInput
                                    placeholder='请输入您的监督卡号码'
                                    underlineColorAndroid={'transparent'}
                                    style={{ fontSize: 14, color: "#333" }}
                                    onChangeText={(txt)=>this.setState({verifi_no:txt})}
                                    defaultValue={this.state.verifi_no}
                                />
                            </View>
                        </View>
                        <View style={styles.input_rows}>
                            <View style={{ width: 100 }}>
                                <Text style={{ fontSize: 14, color: "#333" }}><Text style={{ color: "#f00" }}>*</Text>车辆电召号</Text>
                            </View>
                            <View style={{ flex: 1 }}>
                                <TextInput
                                    placeholder='请输入您的车辆电召号'
                                    underlineColorAndroid={'transparent'}
                                    style={{ fontSize: 14, color: "#333" }}
                                    onChangeText={(txt)=>this.setState({car_call_phone:txt})}
                                    defaultValue={this.state.car_call_phone}
                                />
                            </View>
                        </View>
                    </View>
                    {this.uploadView()}
                </ScrollView>
                <View style={{ padding: 10, backgroundColor: "#fff" }}>
                    <TouchableOpacity onPress={()=>this.onSubmit()} style={styles.submit_btn}>
                        <Text style={{ fontSize: 14, color: "#fff" }}>提交审核</Text>
                    </TouchableOpacity>
                </View>
                <ImagePicker
                    isOpen={this.state.isOpen}
                    onCancel={() => this.setState({ isOpen: false })}
                    onPickImage={(e) => this.onPickImage(e)}
                />
                {this.state.isLoading && <Loading />}
            </View>
        )
    }
}
const styles = StyleSheet.create({
    input_rows: {
        height: 44,
        backgroundColor: "#fff",
        flexDirection: 'row',
        paddingHorizontal: 15,
        alignItems: 'center'
    },
    upload_bg: {
        width: (util.size.width - 40) / 2,
        height: (util.size.width - 40) / 2 / 150 * 98,
        borderRadius: 5
    },
    upload_txt: {
        position: 'absolute',
        left: 0,
        right: 0,
        alignItems: 'center',
        bottom: 15,
    },
    submit_btn: {
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 5,
        backgroundColor: "#009ad9"
    }
})
