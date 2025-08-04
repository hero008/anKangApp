import React, { Component } from 'react';
import { Image, ScrollView, StyleSheet, Text, View, TextInput, ImageBackground, TouchableOpacity } from 'react-native'
import Header from '../../component/header'
import Icon from 'react-native-vector-icons/Ionicons'
import util from '../../common/utils'
import { CommonActions } from '@react-navigation/native';
import { Datepicker } from 'beeshell'
import Modal from 'react-native-modalbox'
import RegionModal from '../../component/regionModal';
import ImagePicker from '../../component/imagePicker';
import Loading from '../../component/loading'
import Api from '../../api/api'
import MyStorage from '../../common/myStorage'
// 注册司机界面
export default class register extends Component {
    constructor(props) {
        super(props)
        this.state = {
            isOpen: false,
            receiptDate: null,
            initDate: null,
            isOpenRegion: false,
            regionActive: null,
            isOpenPicker: false,
            isLoading: false,
            id_card_front: '',//身份证正面
            id_card_back: '',//身份证背面
            driver_card_front: '',//驾驶证正面
            driver_card_back: '',//驾驶证背面
            driving_card_front: '',//行驶证正面
            driving_card_back: '',///行驶证背面
            car_people: '',//人车合影
            certificate_1: '',//从业资格证
            certificate_2: '',//服务监督卡照片
            pickerType: '',//图片选择器类型
            company: '',//公司
            name: '',//姓名
            phone: '',//联系方式
            car_number: '',//车牌号
            supervise_card: '',//监督卡
            call_number: '',//电召号
            certificate_if: true,//是否有资格证
        }
    }

    componentDidMount() {
        let date = util.dateFormat('YYYY-mm-dd', new Date())
        this.setState({ initDate: date })
    }

    renderInput() {
        let { regionActive, certificate_if } = this.state
        let params = this.props.route.params
        if (params.type == 1) {
            return (
                <View style={{ marginBottom: 10 }}>
                    <View style={styles.rows_input}>
                        <Text style={{ fontSize: 14, color: '#333333' }}>城市<Text style={{ color: "#FB2500" }}>*</Text></Text>
                        <TouchableOpacity onPress={() => this.setState({ isOpenRegion: true })} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', paddingLeft: 10 }}>
                            <TextInput
                                placeholder={'请选择城市'}
                                placeholderTextColor={'#999999'}
                                underlineColorAndroid={'transparent'}
                                style={styles.input_txt}
                                editable={false}
                                defaultValue={regionActive ? `${regionActive.province.areaname}${regionActive.city.areaname}${regionActive.area.areaname}` : ''}
                            />
                            <Icon name='chevron-forward-outline' size={15} color={'#C8C8C8'} />
                        </TouchableOpacity>
                    </View>
                    <View style={styles.rows_input}>
                        <Text style={{ fontSize: 14, color: '#333333' }}>公司<Text style={{ color: "#FB2500" }}>*</Text></Text>
                        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', paddingLeft: 10 }}>
                            <TextInput
                                placeholder={'请输入您的公司'}
                                placeholderTextColor={'#999999'}
                                underlineColorAndroid={'transparent'}
                                style={styles.input_txt}
                                onChangeText={(txt) => this.setState({ company: txt })}
                            />
                        </View>
                    </View>
                    <View style={styles.rows_input}>
                        <Text style={{ fontSize: 14, color: '#333333' }}>姓名<Text style={{ color: "#FB2500" }}>*</Text></Text>
                        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', paddingLeft: 10 }}>
                            <TextInput
                                placeholder={'请输入您姓名'}
                                placeholderTextColor={'#999999'}
                                underlineColorAndroid={'transparent'}
                                style={styles.input_txt}
                                onChangeText={(txt) => this.setState({ name: txt })}
                            />
                        </View>
                    </View>
                    <View style={styles.rows_input}>
                        <Text style={{ fontSize: 14, color: '#333333' }}>联系方式<Text style={{ color: "#FB2500" }}>*</Text></Text>
                        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', paddingLeft: 10 }}>
                            <TextInput
                                placeholder={'请输入联系方式'}
                                placeholderTextColor={'#999999'}
                                underlineColorAndroid={'transparent'}
                                style={styles.input_txt}
                                onChangeText={(txt) => this.setState({ phone: txt })}
                            />
                        </View>
                    </View>
                    <View style={styles.rows_input}>
                        <Text style={{ fontSize: 14, color: '#333333' }}>车牌号码<Text style={{ color: "#FB2500" }}>*</Text></Text>
                        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', paddingLeft: 10 }}>
                            <TextInput
                                placeholder={'请输入您的车牌号码'}
                                placeholderTextColor={'#999999'}
                                underlineColorAndroid={'transparent'}
                                style={styles.input_txt}
                                onChangeText={(txt) => this.setState({ car_number: txt })}
                            />
                        </View>
                    </View>
                    <View style={styles.rows_input}>
                        <Text style={{ fontSize: 14, color: '#333333' }}>监督卡<Text style={{ color: "#FB2500" }}>*</Text></Text>
                        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', paddingLeft: 10 }}>
                            <TextInput
                                placeholder={'请输入您的监督卡号码'}
                                placeholderTextColor={'#999999'}
                                underlineColorAndroid={'transparent'}
                                style={styles.input_txt}
                                onChangeText={(txt) => this.setState({ supervise_card: txt })}
                            />
                        </View>
                    </View>
                    <View style={styles.rows_input}>
                        <Text style={{ fontSize: 14, color: '#333333' }}>车辆电召号<Text style={{ color: "#FB2500" }}>*</Text></Text>
                        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', paddingLeft: 10 }}>
                            <TextInput
                                placeholder={'请你输入您车辆电召号'}
                                placeholderTextColor={'#999999'}
                                underlineColorAndroid={'transparent'}
                                style={styles.input_txt}
                                onChangeText={(txt) => this.setState({ call_number: txt })}
                            />
                        </View>
                    </View>
                </View>
            )
        } else {
            return (
                <View style={{ marginBottom: 10 }}>
                    <View style={styles.rows_input}>
                        <Text style={{ fontSize: 14, color: '#333333' }}>城市<Text style={{ color: "#FB2500" }}>*</Text></Text>
                        <TouchableOpacity onPress={() => this.setState({ isOpenRegion: true })} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', paddingLeft: 10 }}>
                            <TextInput
                                placeholder={'请选择城市'}
                                placeholderTextColor={'#999999'}
                                underlineColorAndroid={'transparent'}
                                style={styles.input_txt}
                                editable={false}
                                defaultValue={regionActive ? `${regionActive.province.areaname}${regionActive.city.areaname}${regionActive.area.areaname}` : ''}
                            />
                            <Icon name='chevron-forward-outline' size={15} color={'#C8C8C8'} />
                        </TouchableOpacity>
                    </View>
                    <View style={styles.rows_input}>
                        <Text style={{ fontSize: 14, color: '#333333' }}>姓名<Text style={{ color: "#FB2500" }}>*</Text></Text>
                        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', paddingLeft: 10 }}>
                            <TextInput
                                placeholder={'请输入您姓名'}
                                placeholderTextColor={'#999999'}
                                underlineColorAndroid={'transparent'}
                                style={styles.input_txt}
                                onChangeText={(txt) => this.setState({ name: txt })}
                            />
                        </View>
                    </View>
                    <View style={styles.rows_input}>
                        <Text style={{ fontSize: 14, color: '#333333' }}>联系方式<Text style={{ color: "#FB2500" }}>*</Text></Text>
                        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', paddingLeft: 10 }}>
                            <TextInput
                                placeholder={'请输入您的联系方式'}
                                placeholderTextColor={'#999999'}
                                underlineColorAndroid={'transparent'}
                                style={styles.input_txt}
                                onChangeText={(txt) => this.setState({ phone: txt })}
                            />
                        </View>
                    </View>
                    <View style={styles.rows_input}>
                        <Text style={{ fontSize: 14, color: '#333333' }}>初领驾驶证日期<Text style={{ color: "#FB2500" }}>*</Text></Text>
                        <TouchableOpacity onPress={() => this.setState({ isOpen: true })} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', paddingLeft: 10 }}>
                            <TextInput
                                defaultValue={this.state.receiptDate}
                                placeholder={'请选择初领驾驶证日期'}
                                placeholderTextColor={'#999999'}
                                underlineColorAndroid={'transparent'}
                                style={styles.input_txt}
                                editable={false}
                            />
                            <Icon name='chevron-forward-outline' size={15} color={'#C8C8C8'} />
                        </TouchableOpacity>
                    </View>
                    <View style={styles.rows_input}>
                        <Text style={{ fontSize: 14, color: '#333333' }}> 巡游出租汽车客运资格证</Text>
                        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', paddingLeft: 10, justifyContent: 'flex-end' }}>
                            <TouchableOpacity onPress={() => this.setState({ certificate_if: true })} style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Icon name={certificate_if ? 'checkmark-circle-outline' : 'ellipse-outline'} size={18} color={certificate_if ? '#FE9B25' : "#CCCCCC"} />
                                <Text style={{ fontSize: 14, color: '#999999', marginLeft: 5 }}>已有</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => this.setState({ certificate_if: false })} style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 15 }}>
                                <Icon name={!certificate_if ? 'checkmark-circle-outline' : 'ellipse-outline'} size={18} color={!certificate_if ? '#FE9B25' : "#CCCCCC"} />
                                <Text style={{ fontSize: 14, color: '#999999', marginLeft: 5 }}>未获得</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            )
        }
    }

    renderUpload() {
        let params = this.props.route.params
        let { id_card_front, id_card_back, driver_card_front, driver_card_back, driving_card_front, driving_card_back, car_people, certificate_1, certificate_2 } = this.state
        if (params.type == 1) {
            return (
                <View>
                    <View style={styles.upload_item}>
                        <View style={{ paddingTop: 5, paddingBottom: 15 }}>
                            <Text style={{ fontSize: 14, color: '#333333', fontWeight: 'bold' }}>身份证</Text>
                        </View>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 10 }}>
                            <TouchableOpacity
                                onPress={() => this.setState({ isOpenPicker: true, pickerType: 'id_card_front' })}
                            >
                                {
                                    id_card_front ?
                                        <Image
                                            source={{ uri: id_card_front }}
                                            resizeMode={'cover'}
                                            style={styles.upload_bg}
                                        /> :
                                        <ImageBackground
                                            source={require('../../static/id_f.png')}
                                            style={styles.upload_bg}
                                        >
                                            <View style={styles.upload_txt}>
                                                <Text style={{ fontSize: 13, color: '#697488' }}>上传身份证正面<Text style={{ color: '#FF3636' }}>*</Text></Text>
                                            </View>
                                        </ImageBackground>
                                }
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={() => this.setState({ isOpenPicker: true, pickerType: 'id_card_back' })}
                            >
                                {
                                    id_card_back ?
                                        <Image
                                            source={{ uri: id_card_back }}
                                            resizeMode={'cover'}
                                            style={styles.upload_bg}
                                        /> :
                                        <ImageBackground
                                            source={require('../../static/id_b.png')}
                                            style={styles.upload_bg}
                                        >
                                            <View style={styles.upload_txt}>
                                                <Text style={{ fontSize: 13, color: '#697488' }}>上传身份证背面<Text style={{ color: '#FF3636' }}>*</Text></Text>
                                            </View>
                                        </ImageBackground>
                                }
                            </TouchableOpacity>
                        </View>
                        <View style={{ paddingHorizontal: 10, paddingTop: 10 }}>
                            <Text style={{ fontSize: 11, color: '#FE9B25' }}>*请上传身份证的正反面照片，注意反光，保证内容清晰可见</Text>
                        </View>
                    </View>
                    <View style={styles.upload_item}>
                        <View style={{ paddingTop: 5, paddingBottom: 15 }}>
                            <Text style={{ fontSize: 14, color: '#333333', fontWeight: 'bold' }}>驾驶证</Text>
                        </View>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 10 }}>
                            <TouchableOpacity onPress={() => this.setState({ isOpenPicker: true, pickerType: 'driver_card_front' })}>
                                {
                                    driver_card_front ?
                                        <Image
                                            source={{ uri: driver_card_front }}
                                            resizeMode={'cover'}
                                            style={styles.upload_bg}
                                        /> :
                                        <ImageBackground
                                            source={require('../../static/d_f.png')}
                                            style={styles.upload_bg}
                                        >
                                            <View style={styles.upload_txt}>
                                                <Text style={{ fontSize: 13, color: '#697488' }}>上传驾驶证正面</Text>
                                            </View>
                                        </ImageBackground>
                                }
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => this.setState({ isOpenPicker: true, pickerType: 'driver_card_back' })}>
                                {
                                    driver_card_back ?
                                        <Image
                                            source={{ uri: driver_card_back }}
                                            resizeMode={'cover'}
                                            style={styles.upload_bg}
                                        /> :
                                        <ImageBackground
                                            source={require('../../static/d_b.png')}
                                            style={styles.upload_bg}
                                        >
                                            <View style={styles.upload_txt}>
                                                <Text style={{ fontSize: 13, color: '#697488' }}>上传驾驶证背面</Text>
                                            </View>
                                        </ImageBackground>
                                }
                            </TouchableOpacity>
                        </View>
                    </View>
                    <View style={styles.upload_item}>
                        <View style={{ paddingTop: 5, paddingBottom: 15 }}>
                            <Text style={{ fontSize: 14, color: '#333333', fontWeight: 'bold' }}>行驶证与车辆</Text>
                        </View>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 10, flexWrap: 'wrap' }}>
                            <TouchableOpacity onPress={() => this.setState({ isOpenPicker: true, pickerType: 'driving_card_front' })}>
                                {
                                    driving_card_front ?
                                        <Image
                                            source={{ uri: driving_card_front }}
                                            resizeMode={'cover'}
                                            style={styles.upload_bg}
                                        /> :
                                        <ImageBackground
                                            source={require('../../static/r_f.png')}
                                            style={styles.upload_bg}
                                        >
                                            <View style={styles.upload_txt}>
                                                <Text style={{ fontSize: 13, color: '#697488' }}>上传行驶证正本正面</Text>
                                            </View>
                                        </ImageBackground>
                                }
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => this.setState({ isOpenPicker: true, pickerType: 'driving_card_back' })}>
                                {
                                    driving_card_back ?
                                        <Image
                                            source={{ uri: driving_card_back }}
                                            resizeMode={'cover'}
                                            style={styles.upload_bg}
                                        /> :
                                        <ImageBackground
                                            source={require('../../static/r_b.png')}
                                            style={styles.upload_bg}
                                        >
                                            <View style={styles.upload_txt}>
                                                <Text style={{ fontSize: 13, color: '#697488' }}>上传行驶证正本背面</Text>
                                            </View>
                                        </ImageBackground>
                                }
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => this.setState({ isOpenPicker: true, pickerType: 'car_people' })}>
                                {
                                    car_people ?
                                        <Image
                                            source={{ uri: car_people }}
                                            resizeMode={'cover'}
                                            style={styles.upload_bg}
                                        /> :
                                        <ImageBackground
                                            source={require('../../static/upload.png')}
                                            style={[styles.upload_bg, { marginTop: 15 }]}
                                        >
                                            <View style={styles.upload_txt}>
                                                <Text style={{ fontSize: 13, color: '#697488' }}>上传人车合影</Text>
                                            </View>
                                        </ImageBackground>
                                }
                            </TouchableOpacity>

                        </View>
                    </View>
                    <View style={styles.upload_item}>
                        <View style={{ paddingTop: 5, paddingBottom: 15 }}>
                            <Text style={{ fontSize: 14, color: '#333333', fontWeight: 'bold' }}>相关资格证</Text>
                        </View>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 10 }}>
                            <TouchableOpacity onPress={() => this.setState({ isOpenPicker: true, pickerType: 'certificate_1' })}>
                                {
                                    certificate_1 ?
                                        <Image
                                            source={{ uri: certificate_1 }}
                                            resizeMode={'cover'}
                                            style={styles.upload_bg}
                                        /> :
                                        <ImageBackground
                                            source={require('../../static/upload.png')}
                                            style={styles.upload_bg}
                                        >
                                            <View style={styles.upload_txt}>
                                                <Text style={{ fontSize: 13, color: '#697488' }}>上传从业资格证</Text>
                                            </View>
                                        </ImageBackground>
                                }
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => this.setState({ isOpenPicker: true, pickerType: 'certificate_2' })}>
                                {
                                    certificate_2 ?
                                        <Image
                                            source={{ uri: certificate_2 }}
                                            resizeMode={'cover'}
                                            style={styles.upload_bg}
                                        /> :
                                        <ImageBackground
                                            source={require('../../static/upload.png')}
                                            style={styles.upload_bg}
                                        >
                                            <View style={styles.upload_txt}>
                                                <Text style={{ fontSize: 13, color: '#697488' }}>上传服务监督卡照片</Text>
                                            </View>
                                        </ImageBackground>
                                }
                            </TouchableOpacity>


                        </View>
                    </View>
                </View>
            )
        } else {
            return (
                <View>
                    <View style={styles.upload_item}>
                        <View style={{ paddingTop: 5, paddingBottom: 15 }}>
                            <Text style={{ fontSize: 14, color: '#333333', fontWeight: 'bold' }}>身份证</Text>
                        </View>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 10 }}>
                            <TouchableOpacity
                                onPress={() => this.setState({ isOpenPicker: true, pickerType: 'id_card_front' })}
                            >
                                {
                                    id_card_front ?
                                        <Image
                                            source={{ uri: id_card_front }}
                                            resizeMode={'cover'}
                                            style={styles.upload_bg}
                                        /> :
                                        <ImageBackground
                                            source={require('../../static/id_f.png')}
                                            style={styles.upload_bg}
                                        >
                                            <View style={styles.upload_txt}>
                                                <Text style={{ fontSize: 13, color: '#697488' }}>上传身份证正面<Text style={{ color: '#FF3636' }}>*</Text></Text>
                                            </View>
                                        </ImageBackground>
                                }
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={() => this.setState({ isOpenPicker: true, pickerType: 'id_card_back' })}
                            >
                                {
                                    id_card_back ?
                                        <Image
                                            source={{ uri: id_card_back }}
                                            resizeMode={'cover'}
                                            style={styles.upload_bg}
                                        /> :
                                        <ImageBackground
                                            source={require('../../static/id_b.png')}
                                            style={styles.upload_bg}
                                        >
                                            <View style={styles.upload_txt}>
                                                <Text style={{ fontSize: 13, color: '#697488' }}>上传身份证背面<Text style={{ color: '#FF3636' }}>*</Text></Text>
                                            </View>
                                        </ImageBackground>
                                }
                            </TouchableOpacity>
                        </View>
                        <View style={{ paddingHorizontal: 10, paddingTop: 10 }}>
                            <Text style={{ fontSize: 11, color: '#FE9B25' }}>*请上传身份证的正反面照片，注意反光，保证内容清晰可见</Text>
                        </View>
                    </View>
                    <View style={styles.upload_item}>
                        <View style={{ paddingTop: 5, paddingBottom: 15 }}>
                            <Text style={{ fontSize: 14, color: '#333333', fontWeight: 'bold' }}>驾驶证</Text>
                        </View>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 10 }}>
                            <TouchableOpacity onPress={() => this.setState({ isOpenPicker: true, pickerType: 'driver_card_front' })}>
                                {
                                    driver_card_front ?
                                        <Image
                                            source={{ uri: driver_card_front }}
                                            resizeMode={'cover'}
                                            style={styles.upload_bg}
                                        /> :
                                        <ImageBackground
                                            source={require('../../static/d_f.png')}
                                            style={styles.upload_bg}
                                        >
                                            <View style={styles.upload_txt}>
                                                <Text style={{ fontSize: 13, color: '#697488' }}>上传驾驶证正面</Text>
                                            </View>
                                        </ImageBackground>
                                }
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => this.setState({ isOpenPicker: true, pickerType: 'driver_card_back' })}>
                                {
                                    driver_card_back ?
                                        <Image
                                            source={{ uri: driver_card_back }}
                                            resizeMode={'cover'}
                                            style={styles.upload_bg}
                                        /> :
                                        <ImageBackground
                                            source={require('../../static/d_b.png')}
                                            style={styles.upload_bg}
                                        >
                                            <View style={styles.upload_txt}>
                                                <Text style={{ fontSize: 13, color: '#697488' }}>上传驾驶证背面</Text>
                                            </View>
                                        </ImageBackground>
                                }
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            )
        }
    }

    onSubmit() {
        let { regionActive, company, name, phone, car_number, supervise_card, call_number, id_card_front, id_card_back, driver_card_front, driver_card_back, driving_card_front, driving_card_back, car_people, certificate_1, certificate_2, receiptDate, certificate_if } = this.state
        let params = this.props.route.params
        let func
        let obj = {}
        if (!regionActive) {
            util.onToast('请选择城市')
            return false
        }
        if (!name) {
            util.onToast('请输入姓名')
            return false
        }
        if (!phone) {
            util.onToast('请输入联系方式')
        }
        if (!id_card_front) {
            util.onToast('请上传身份证正面')
            return false
        }
        if (!id_card_back) {
            util.onToast('请上传身份证背面')
            return false
        }
        obj.province_id = regionActive.province.id
        obj.city_id = regionActive.city.id
        obj.county_id = regionActive.area.id
        obj.user_name = name
        obj.link_phone = phone
        let img = {}
        img.image5 = id_card_front
        img.image6 = id_card_back
        if (params.type == 1) {
            if (!company) {
                util.onToast('请输入公司名称')
                return false
            }
            if (!car_number) {
                util.onToast('请输入车牌号码')
                return false
            }
            if (!supervise_card) {
                util.onToast('请输入您的监督卡号码')
                return false
            }
            if (!call_number) {
                util.onToast('请输入您车辆电召号')
                return false
            }
            if (!driver_card_front) {
                util.onToast('请上传驾驶证正面')
                return false
            }
            if (!driver_card_back) {
                util.onToast('请上传驾驶证背面')
                return false
            }
            obj.company = company
            obj.car_no = car_number
            obj.verifi_no = supervise_card
            obj.car_call_phone = call_number
            img.image1 = driver_card_front
            img.image2 = driver_card_back
            func = Api.registerDriverOnCar(obj)
        } else {
            if (!receiptDate) {
                util.onToast('请选择初领驾驶证日期')
                return false
            }
            obj.driving_bgdate = receiptDate
            obj.is_operator_quali = certificate_if ? 1 : 0
            func = Api.registerDriverNoCar(obj)
        }
        if (driving_card_front) {
            img.image3 = driving_card_front
        }
        if (driving_card_back) {
            img.image4 = driving_card_back
        }
        if (car_people) {
            img.image7 = car_people
        }
        if (certificate_1) {
            img.image8 = certificate_1
        }
        if (certificate_2) {
            img.image9 = certificate_2
        }
        Api.saveImages(img).then(res => {
            LOG('=====saveImages=>>>>>', JSON.stringify(res))
            if (res.status == 0) {
                func.then(async res => {
                    util.onToast(res.msg)
                    if (res.status == 0) {
                        MyStorage.removeStorage('userData')
                        const resetAction = CommonActions.reset({
                            index: 1,
                            routes: [
                                { name: 'login' }
                            ],
                        })
                        this.props.navigation.dispatch(resetAction)
                    }
                    LOG('=====司机=>>>>>', JSON.stringify(res))

                })
            } else {
                util.onToast(res.msg)
            }
        })

    }

    onConfirmDate() {
        let { receiptDate, initDate } = this.state
        if (!receiptDate) {
            this.setState({
                receiptDate: initDate
            })
        }
        this.setState({ isOpen: false })
    }

    dateModal() {
        let { receiptDate, initDate } = this.state
        let date = receiptDate || initDate
        return (
            <Modal
                isOpen={this.state.isOpen}
                backdropPressToClose={false}
                swipeToClose={false}
                style={styles.date_modal}
                position={'bottom'}
                onClosed={() => this.setState({ isOpen: false })}
            >
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24, paddingVertical: 15 }}>
                    <TouchableOpacity
                        onPress={() => this.setState({ isOpen: false })}
                    >
                        <Icon name={'close-outline'} color={'#f00'} size={20} />
                    </TouchableOpacity>
                    <Text style={{ fontSize: 14, color: "#333333" }}>初次领证日期</Text>
                    <TouchableOpacity
                        onPress={() => this.onConfirmDate()}
                    >
                        <Icon name={'checkmark-outline'} color={'#F1B603'} size={20} />
                    </TouchableOpacity>
                </View>
                <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 20, alignItems: 'center' }}>
                    <Datepicker
                        proportion={[1, 1, 1]}
                        startYear={2010}
                        numberOfYears={50}
                        date={date}
                        onChange={(date) => {
                            this.setState({ receiptDate: date })
                        }}
                    />
                </View>
            </Modal>
        )
    }

    onConfirmRegion(province, city, area) {
        let obj = {
            province,
            city,
            area
        }
        this.setState({
            regionActive: obj,
            isOpenRegion: false
        })
    }

    setLoading(val) {
        this.setState({ isLoading: val })
    }

    onPickImage(e) {
        this.setLoading(true)
        let { uri, fileName } = e
        if(!fileName){
            fileName = new Date()+'.png'
        }
        let default_image = {
            uri: uri,
            type: "multipart/form-data",
            name: fileName
        }
        let datakey = []
        datakey['image_file_storageImage'] = default_image
        Api.uploadImage(datakey).then(res => {
            this.setLoading(false)
            if (res.status == 0) {
                let { pickerType } = this.state
                let url = res.data.imageUrl
                this.checkImage(url, pickerType)
            }
        })
    }


    checkImage(url, type) {
        let func
        let obj = {}
        if (type == 'id_card_front') {
            obj.image5 = url
            func = Api.checkFrontIDCard(obj)
        }
        if (type == 'id_card_back') {
            obj.image6 = url
            func = Api.checkBackIDCard(obj)
        }
        if (type == 'driver_card_front') {
            obj.image1 = url
            func = Api.checkFrontDriver(obj)
        }
        if (type == 'driver_card_back') {
            obj.image2 = url
            func = Api.checkBackDriver(obj)
        }
        if (type == 'driving_card_front') {
            obj.image3 = url
            func = Api.checkFrontDriving(obj)
        }
        if (type == 'driving_card_back') {
            obj.image4 = url
            func = Api.checkBackDriving(obj)
        }
        if(func){
            func.then(res => {
                LOG('=====',res)
                if (res.status == 0) {
                    this.setState({
                        [type]: url
                    })
                } else {
                    util.onToast(res.msg)
                }
            })
        }else{
            this.setState({
                [type]: url
            })
        }

    }


    render() {
        let params = this.props.route.params
        return (
            <View style={{ flex: 1 }}>
                <Header navigation={this.props.navigation} initObj={{ title: params.title }} />
                <ScrollView style={{ flex: 1 }}>
                    {this.renderInput()}
                    {this.renderUpload()}
                    <View style={{ paddingHorizontal: 15, paddingVertical: 12, backgroundColor: "#fff" }}>
                        <TouchableOpacity onPress={() => this.onSubmit()} style={styles.submit_btn}>
                            <Text style={{ fontSize: 15, color: "#000000" }}>提交审核</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
                {this.dateModal()}
                <RegionModal
                    isOpen={this.state.isOpenRegion}
                    onClosed={() => this.setState({ isOpenRegion: false })}
                    onConfirm={(province, city, area) => this.onConfirmRegion(province, city, area)}
                />
                <ImagePicker
                    isOpen={this.state.isOpenPicker}
                    onCancel={() => this.setState({ isOpenPicker: false })}
                    onPickImage={(e) => this.onPickImage(e)}
                />
                {this.state.isLoading && <Loading />}
            </View>
        )
    }
}
const styles = StyleSheet.create({
    rows_input: {
        height: 55,
        paddingHorizontal: 15,
        flexDirection: "row",
        alignItems: 'center',
        backgroundColor: "#fff",
        borderBottomWidth: 1,
        borderBottomColor: "#F7F7F7"
    },
    input_txt: {
        flex: 1,
        fontSize: 14,
        color: "#333",
        textAlign: 'right'
    },
    upload_item: {
        backgroundColor: "#fff",
        borderBottomWidth: 1,
        borderBottomColor: "#f7f7f7",
        padding: 15
    },
    upload_bg: {
        width: (util.size.width - 75) / 2,
        height: (util.size.width - 75) / 2 / 150 * 98
    },
    upload_txt: {
        position: 'absolute',
        left: 0,
        right: 0,
        alignItems: 'center',
        bottom: 15,
    },
    submit_btn: {
        height: 45,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: "#F1B603",
        borderRadius: 5,
    },
    date_modal: {
        height: 250,
        backgroundColor: "#fff",
        borderTopLeftRadius: 15,
        borderTopRightRadius: 15,
    },
})
